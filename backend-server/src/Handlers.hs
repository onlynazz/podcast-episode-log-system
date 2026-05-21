{-# LANGUAGE OverloadedStrings, ScopedTypeVariables #-}
module Handlers where

import Control.Monad (forM, forM_)

import Prelude hiding (exp)
import Servant
import Schema
import Api
import Database.Persist
import Database.Persist.Sqlite
import Control.Monad.IO.Class (liftIO, MonadIO)
import Data.Text (Text)
import qualified Data.Text as T
import Crypto.Hash (SHA256, hash, Digest)
import qualified Data.ByteString.Char8 as B
import Web.JWT
import Data.Time.Clock (getCurrentTime, addUTCTime)
import Data.Time.Clock.POSIX (utcTimeToPOSIXSeconds)
import qualified Data.Map as Map
import Data.Aeson (Value(..))

-- Helper for password hashing
hashPassword :: Text -> Text
hashPassword pass = T.pack . show $ (hash (B.pack $ T.unpack pass) :: Digest SHA256)

-- JWT Secret (Should be in config)
jwtSecret :: Text
jwtSecret = "super-secret-key-for-podcast-app"

createToken :: Entity User -> IO Text
createToken (Entity userId _) = do
    now <- getCurrentTime
    let claims = mempty { 
            iss = stringOrURI "podcast-server",
            Web.JWT.exp = numericDate . utcTimeToPOSIXSeconds $ addUTCTime (fromIntegral $ 3600 * 24) now,
            unregisteredClaims = ClaimsMap $ Map.fromList [("user_id", Data.Aeson.String (T.pack $ show userId))]
        }
    return $ encodeSigned (hmacSecret jwtSecret) (JOSEHeader Nothing Nothing Nothing Nothing) claims

-- Handlers
server :: ConnectionPool -> Server PodcastAPI
server pool = 
    signup pool
    :<|> login pool
    :<|> getEpisodes pool
    :<|> addEpisode pool
    :<|> getEpisode pool
    :<|> updateEpisode pool
    :<|> deleteEpisode pool
    :<|> getGuests pool
    :<|> getTags pool
    :<|> getHosts pool

signup :: ConnectionPool -> User -> Handler (Entity User)
signup pool user = do
    let secureUser = user { 
        userPassword = hashPassword (userPassword user),
        userRole = "viewer" 
    }
    liftIO $ flip runSqlPersistMPool pool $ do
        userId <- insert secureUser
        return $ Entity userId secureUser

login :: ConnectionPool -> LoginRequest -> Handler AuthResponse
login pool req = do
    mUser <- liftIO $ flip runSqlPersistMPool pool $ 
        selectFirst [UserEmail ==. loginEmail req, UserPassword ==. hashPassword (loginPassword req)] []
    case mUser of
        Nothing -> throwError err401 { errBody = "Invalid email or password" }
        Just userEnt -> do
            token <- liftIO $ createToken userEnt
            return $ AuthResponse token userEnt

getEpisodes :: ConnectionPool -> Maybe Int -> Maybe Int -> Maybe Text -> Maybe Text -> Maybe Text -> Maybe Text -> Handler [EpisodeDetail]
getEpisodes pool mPage mLimit mSearch mTag mGuest mHost = liftIO $ flip runSqlPersistMPool pool $ do
    let limit = maybe 10 id mLimit
    let offset = maybe 0 (\p -> (p - 1) * limit) mPage
    
    eps <- selectList [] [Desc EpisodePublishDate]
    let titleFilteredEps = case mSearch of
            Nothing -> eps
            Just s -> filter (\(Entity _ ep) -> T.toLower s `T.isInfixOf` T.toLower (episodeTitle ep)) eps
    
    detailList <- forM titleFilteredEps $ \(Entity eid ep) -> do
        etags <- selectList [EpisodeTagEpisodeId ==. eid] []
        tagEnts <- forM etags $ \(Entity _ (EpisodeTag _ tid)) -> do
            mTag <- get tid
            return $ Entity tid (maybe (Tag "Unknown") id mTag)
        
        eguests <- selectList [EpisodeGuestEpisodeId ==. eid] []
        guestEnts <- forM eguests $ \(Entity _ (EpisodeGuest _ gid)) -> do
            mGuest <- get gid
            return $ Entity gid (maybe (Guest "Unknown" Nothing) id mGuest)
            
        ehosts <- selectList [EpisodeHostEpisodeId ==. eid] []
        hostEnts <- forM ehosts $ \(Entity _ (EpisodeHost _ hid)) -> do
            mHost <- get hid
            return $ Entity hid (maybe (Host "Unknown") id mHost)
        
        return $ EpisodeDetail (Entity eid ep) tagEnts guestEnts hostEnts

    let finalFiltered = filter (\(EpisodeDetail _ tags guests hosts) -> 
            let matchTag = case mTag of
                    Nothing -> True
                    Just t -> any (\(Entity _ (Tag tname)) -> T.toLower t == T.toLower tname) tags
                matchGuest = case mGuest of
                    Nothing -> True
                    Just g -> any (\(Entity _ (Guest gname _)) -> T.toLower g == T.toLower gname) guests
                matchHost = case mHost of
                    Nothing -> True
                    Just h -> any (\(Entity _ (Host hname)) -> T.toLower h == T.toLower hname) hosts
            in matchTag && matchGuest && matchHost
          ) detailList
          
    return $ take limit $ drop offset finalFiltered

addEpisode :: ConnectionPool -> EpisodeRequest -> Handler (Key Episode)
addEpisode pool req = liftIO $ flip runSqlPersistMPool pool $ do
    eid <- insert (reqEpisode req)
    syncTags eid (reqTags req)
    syncGuests eid (reqGuests req)
    syncHosts eid (reqHosts req)
    return eid

getEpisode :: ConnectionPool -> EpisodeId -> Handler EpisodeDetail
getEpisode pool eid = do
    mEp <- liftIO $ flip runSqlPersistMPool pool $ get eid
    case mEp of
        Nothing -> throwError err404
        Just ep -> liftIO $ flip runSqlPersistMPool pool $ do
            -- Fetch Tags
            etags <- selectList [EpisodeTagEpisodeId ==. eid] []
            tagEnts <- forM etags $ \(Entity _ (EpisodeTag _ tid)) -> do
                mTag <- get tid
                return $ Entity tid (maybe (Tag "Unknown") id mTag)
            
            -- Fetch Guests
            eguests <- selectList [EpisodeGuestEpisodeId ==. eid] []
            guestEnts <- forM eguests $ \(Entity _ (EpisodeGuest _ gid)) -> do
                mGuest <- get gid
                return $ Entity gid (maybe (Guest "Unknown" Nothing) id mGuest)

            -- Fetch Hosts
            ehosts <- selectList [EpisodeHostEpisodeId ==. eid] []
            hostEnts <- forM ehosts $ \(Entity _ (EpisodeHost _ hid)) -> do
                mHost <- get hid
                return $ Entity hid (maybe (Host "Unknown") id mHost)
            
            return $ EpisodeDetail (Entity eid ep) tagEnts guestEnts hostEnts

updateEpisode :: ConnectionPool -> EpisodeId -> EpisodeRequest -> Handler ()
updateEpisode pool eid req = liftIO $ flip runSqlPersistMPool pool $ do
    replace eid (reqEpisode req)
    -- Clear and re-sync
    deleteWhere [EpisodeTagEpisodeId ==. eid]
    deleteWhere [EpisodeGuestEpisodeId ==. eid]
    deleteWhere [EpisodeHostEpisodeId ==. eid]
    syncTags eid (reqTags req)
    syncGuests eid (reqGuests req)
    syncHosts eid (reqHosts req)

syncTags :: (MonadIO m) => EpisodeId -> [Text] -> SqlPersistT m ()
syncTags eid tnames = forM_ tnames $ \t -> do
    mt <- getBy (UniqueTag t)
    tid <- case mt of
        Nothing -> insert (Tag t)
        Just (Entity tid _) -> return tid
    insert_ (EpisodeTag eid tid)

syncGuests :: (MonadIO m) => EpisodeId -> [Text] -> SqlPersistT m ()
syncGuests eid gnames = forM_ gnames $ \g -> do
    mg <- getBy (UniqueGuest g)
    gid <- case mg of
        Nothing -> insert (Guest g Nothing)
        Just (Entity gid _) -> return gid
    insert_ (EpisodeGuest eid gid)

syncHosts :: (MonadIO m) => EpisodeId -> [Text] -> SqlPersistT m ()
syncHosts eid hnames = forM_ hnames $ \h -> do
    mh <- getBy (UniqueHost h)
    hid <- case mh of
        Nothing -> insert (Host h)
        Just (Entity hid _) -> return hid
    insert_ (EpisodeHost eid hid)

deleteEpisode :: ConnectionPool -> EpisodeId -> Handler ()
deleteEpisode pool eid = liftIO $ flip runSqlPersistMPool pool $ do
    deleteWhere [EpisodeTagEpisodeId ==. eid]
    deleteWhere [EpisodeGuestEpisodeId ==. eid]
    delete eid

getGuests :: ConnectionPool -> Handler [Entity Guest]
getGuests pool = liftIO $ flip runSqlPersistMPool pool $ selectList [] [Asc GuestName]

getTags :: ConnectionPool -> Handler [Entity Tag]
getTags pool = liftIO $ flip runSqlPersistMPool pool $ selectList [] [Asc TagTagName]

getHosts :: ConnectionPool -> Handler [Entity Host]
getHosts pool = liftIO $ flip runSqlPersistMPool pool $ selectList [] [Asc HostName]
