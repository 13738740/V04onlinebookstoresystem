import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { SearchProvider } from './contexts/SearchContext';
import Rout from './comp/route';
import Nav from './comp/nav';
import { CometChat } from '@cometchat-pro/chat'; 

const appID = "16775565da8ee708c";
const region = "US";

const appSetting = new CometChat.AppSettingsBuilder()
  .subscribePresenceForAllUsers()
  .setRegion(region)
  .build();

function App() {
  useEffect(() => {
    CometChat.init(appID, appSetting).then(
      () => {
        console.log("CometChat initialization completed successfully");
      },
      error => {
        console.error("CometChat initialization failed", error);
      }
    );
  }, []);

  return (
    <SearchProvider>
      <BrowserRouter> 
        <Nav />
        <Rout /> 
      </BrowserRouter>
    </SearchProvider>
  );
}

export default App;