import * as signalR from "@microsoft/signalr";

const hubUrl = "http://109.230.206.175:1013/api/userNotificationHub";

console.log('this is signalRService.ts');

const connection = new signalR.HubConnectionBuilder()
  .withUrl(hubUrl, {
    withCredentials: false
  })
  .withAutomaticReconnect()
  .configureLogging(signalR.LogLevel.Information)
  .build();

const startConnection = async () => {
  try {
    await connection.start();
    console.log("SignalR Connected.");
    return true;
  } catch (err) {
    console.error("Error connecting to hub:", err);
    return false;
  }
};

const registerUser = async (userId: string) => {
  // console.log(userId);
  try {
    if (connection.state === signalR.HubConnectionState.Connected) {
      await connection.invoke("RegisterUser", userId);
      console.log(`User ${userId} registered to hub.`);
    }
  } catch (err) {
    console.error("Error registering user:", err);
  }
};


export { connection, startConnection, registerUser };