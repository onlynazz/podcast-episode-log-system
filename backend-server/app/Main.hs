{-# LANGUAGE OverloadedStrings #-}
module Main where

import Network.Wai.Handler.Warp (run)
import Network.Wai.Middleware.Cors
import Network.Wai.Middleware.RequestLogger (logStdoutDev)
import Database.Persist.Sqlite
import Control.Monad.Logger (runStdoutLoggingT)
import Servant
import Api
import Handlers
import Schema
import qualified Data.Text as T
import Control.Monad.IO.Class (liftIO)

main :: IO ()
main = do
    let dbName = "podcast.db" :: T.Text
    let port = 8080
    
    putStrLn $ "Running migrations on " ++ T.unpack dbName ++ "..."
    runStdoutLoggingT $ withSqlitePool dbName 10 $ \pool -> liftIO $ do
        runSqlPersistMPool (runMigration migrateAll) pool
    
    putStrLn $ "Starting server on port " ++ show port ++ "..."
    runStdoutLoggingT $ withSqlitePool dbName 10 $ \pool -> liftIO $ do
        run port (logStdoutDev $ cors (const $ Just appCorsPolicy) $ serve podcastAPI (server pool))

appCorsPolicy :: CorsResourcePolicy
appCorsPolicy = simpleCorsResourcePolicy
    { corsOrigins = Nothing -- Allow all for demo
    , corsMethods = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    , corsRequestHeaders = ["Content-Type", "Authorization"]
    }
