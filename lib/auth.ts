import { getAuth } from "firebase/auth";
import { app } from "./firebase";

// Reuse the Firebase app already initialized by this project.
export const auth = getAuth(app);
