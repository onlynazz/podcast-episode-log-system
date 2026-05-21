{-# LANGUAGE DataKinds, DeriveGeneric, FlexibleInstances, GeneralizedNewtypeDeriving, MultiParamTypeClasses, OverloadedStrings, QuasiQuotes, TemplateHaskell, TypeFamilies, TypeOperators, DerivingStrategies, StandaloneDeriving, UndecidableInstances, GADTs, EmptyDataDecls #-}
module Schema where

import Database.Persist.TH
import Database.Persist.Sql
import Data.Text (Text)
import Data.Time (UTCTime)
import GHC.Generics (Generic)
import Data.Aeson (ToJSON(..), FromJSON(..), object, (.=), (.:), withObject)

share [mkPersist sqlSettings, mkMigrate "migrateAll"] [persistLowerCase|
User json
    email Text
    password Text
    name Text
    role Text
    UniqueEmail email
    deriving Show Generic

Episode json
    title Text
    episodeNumber Int
    publishDate UTCTime
    durationMinutes Int
    summary Text
    audioUrl Text
    deriving Show Generic

Guest json
    name Text
    bioLink Text Maybe
    UniqueGuest name
    deriving Show Generic

Tag json
    tagName Text
    UniqueTag tagName
    deriving Show Generic

EpisodeGuest json
    episodeId EpisodeId
    guestId GuestId
    UniqueEpisodeGuest episodeId guestId
    deriving Show Generic

EpisodeTag json
    episodeId EpisodeId
    tagId TagId
    UniqueEpisodeTag episodeId tagId
    deriving Show Generic

Host json
    name Text
    UniqueHost name
    deriving Show Generic

EpisodeHost json
    episodeId EpisodeId
    hostId HostId
    UniqueEpisodeHost episodeId hostId
    deriving Show Generic
|]
