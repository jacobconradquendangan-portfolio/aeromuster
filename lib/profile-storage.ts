export type PassengerProfile = {
  name: string;
  age: string;
  image: string;
  address: string;
  email: string;
  phone: string;
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
};

export const defaultPassengerProfile: PassengerProfile = {
  name: "Jane Doe",
  age: "24",
  image: "",
  address: "Block 1, Lot 2, JD Street, Pasay City, Philippines",
  email: "janedoe2000@gmail.com",
  phone: "0999 121 2233",
  emergencyContactName: "John Doe",
  emergencyContactRelationship: "Brother",
  emergencyContactPhone: "0999 121 2233",
};

const databaseName = "safepass-profile";
const databaseVersion = 1;
const storeName = "profiles";
const profileKey = "passenger";

function openProfileDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(databaseName, databaseVersion);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open profile storage."));
    request.onblocked = () =>
      reject(new Error("Profile storage is blocked by another browser tab."));
  });
}

function isPassengerProfile(value: unknown): value is PassengerProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;
  return (
    typeof profile.name === "string" &&
    typeof profile.age === "string" &&
    typeof profile.image === "string" &&
    typeof profile.address === "string" &&
    typeof profile.email === "string" &&
    typeof profile.phone === "string" &&
    typeof profile.emergencyContactName === "string" &&
    typeof profile.emergencyContactRelationship === "string" &&
    typeof profile.emergencyContactPhone === "string"
  );
}

export async function loadPassengerProfile(): Promise<PassengerProfile> {
  const database = await openProfileDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, "readonly");
    const request = transaction.objectStore(storeName).get(profileKey);
    let profile = defaultPassengerProfile;

    request.onsuccess = () => {
      if (request.result !== undefined) {
        if (isPassengerProfile(request.result)) {
          profile =
            request.result.image === "/img/avatar.jpg"
              ? { ...request.result, image: "" }
              : request.result;
        } else {
          transaction.abort();
          database.close();
          reject(new Error("Saved profile data is invalid."));
        }
      }
    };
    transaction.oncomplete = () => {
      database.close();
      resolve(profile);
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not read the saved profile."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not read the saved profile."));
    };
  });
}

export async function savePassengerProfile(profile: PassengerProfile): Promise<void> {
  const database = await openProfileDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, "readwrite");
    transaction.objectStore(storeName).put(profile, profileKey);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not save the profile."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not save the profile."));
    };
  });
}
