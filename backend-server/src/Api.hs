{-# LANGUAGE DataKinds, TypeOperators, DeriveGeneric #-}
module Api where

import Servant
import Schema
import Data.Text (Text)
import GHC.Generics (Generic)
import Data.Aeson (ToJSON, FromJSON)
import Database.Persist (Entity, Key)

-- Auth Types
data LoginRequest = LoginRequest
    { loginEmail :: Text
    , loginPassword :: Text
    } deriving (Generic, Show)
instance FromJSON LoginRequest

data AuthResponse = AuthResponse
    { token :: Text
    , user :: Entity User
    } deriving (Generic, Show)
instance ToJSON AuthResponse

-- Episode Types
data EpisodeRequest = EpisodeRequest
    { reqEpisode :: Episode
    , reqTags :: [Text]
    , reqGuests :: [Text]
    , reqHosts :: [Text]
    } deriving (Generic, Show)
instance FromJSON EpisodeRequest

data EpisodeDetail = EpisodeDetail
    { detailEpisode :: Entity Episode
    , detailTags :: [Entity Tag]
    , detailGuests :: [Entity Guest]
    , detailHosts :: [Entity Host]
    } deriving (Generic, Show)
instance ToJSON EpisodeDetail

-- API Definition
type PodcastAPI = 
    -- Auth
    "api" :> "auth" :> "signup" :> ReqBody '[JSON] User :> Post '[JSON] (Entity User)
    :<|> "api" :> "auth" :> "login" :> ReqBody '[JSON] LoginRequest :> Post '[JSON] AuthResponse

    -- Episodes
    :<|> "api" :> "episodes" :> QueryParam "page" Int :> QueryParam "limit" Int :> QueryParam "search" Text :> QueryParam "tag" Text :> QueryParam "guest" Text :> QueryParam "host" Text :> Get '[JSON] [EpisodeDetail]
    :<|> "api" :> "episodes" :> ReqBody '[JSON] EpisodeRequest :> Post '[JSON] (Key Episode)
    :<|> "api" :> "episodes" :> Capture "id" EpisodeId :> Get '[JSON] EpisodeDetail
    :<|> "api" :> "episodes" :> Capture "id" EpisodeId :> ReqBody '[JSON] EpisodeRequest :> Put '[JSON] ()
    :<|> "api" :> "episodes" :> Capture "id" EpisodeId :> Delete '[JSON] ()

    -- Guests, Tags & Hosts
    :<|> "api" :> "guests" :> Get '[JSON] [Entity Guest]
    :<|> "api" :> "tags" :> Get '[JSON] [Entity Tag]
    :<|> "api" :> "hosts" :> Get '[JSON] [Entity Host]

podcastAPI :: Proxy PodcastAPI
podcastAPI = Proxy
