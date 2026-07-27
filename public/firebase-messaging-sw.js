/* public/firebase-messaging-sw.js */

importScripts("https://www.gstatic.com/firebasejs/12.16.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.16.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDoRr6x04LwcvtVUy6aKdxZqK95MFyKuvE",
  authDomain: "digiattend-2c1bf.firebaseapp.com",
  projectId: "digiattend-2c1bf",
  storageBucket: "digiattend-2c1bf.firebasestorage.app",
  messagingSenderId: "1082031012739",
  appId: "1:1082031012739:web:eff1968b21f43f97ca54b6",
});

const messaging = firebase.messaging();

// Don't call showNotification() here.
// Firebase already displays notification payloads automatically.
messaging.onBackgroundMessage((payload) => {
  console.log("[FCM Background]", payload);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = event.notification.data?.url || "/";

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin)) {
          client.focus();
          client.navigate(url);
          return;
        }
      }

      return clients.openWindow(url);
    })
  );
});