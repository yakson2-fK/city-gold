import * as SecureStore from "expo-secure-store";
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    signInWithEmailAndPassword,
    signOut
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { create } from "zustand";
import { auth, db } from "../config/firebaseconfig";

export const useAuthStore = create((set) => ({
  // declearing states
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: true,
  authError: null,

  // checking for authenticated users

  initializeAuth: () => {
    onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        set({
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        });
        return;
      }

      if (!firebaseUser.emailVerified) {
        set({
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        });
        return;
      }

      //   fetching user data
      try {
        const docRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(docRef);
        console.log("hiii", userDoc);

        const userData = userDoc.exists()
          ? { id: firebaseUser.id, uid: firebaseUser.uid, ...userDoc.data() }
          : {
              id: firebaseUser.uid,
              uid: firebaseUser.uid,
              email: firebaseUser.email,
            };
        set({
          user: userData,
          isAuthenticated: true,
          isInitializing: false,
        });
      } catch (error) {
        console.log("error", "error getting user data", error);
        set({
          user: {
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
          },
          isAuthenticated: true,
          isInitializing: false,
        });
      }
    });
  },

  //   set user
  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
    }),

  // Signup
  signup: async (email, password, fullname, staffid) => {
    set({
      isLoading: true,
      authError: null,
    });
    // firebase credentials
    try {
      const userCred = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      await sendEmailVerification(userCred.user);
      const token = await userCred.user.getIdToken();
      await SecureStore.setItemAsync("userToken", token);

      const userData = {
        id: userCred.user.uid,
        uid: userCred.user.uid,
        email: userCred.user.email,
        fullname: fullname,
        staffid: staffid,
        createdAt: new Date(),
      };

      // save user data  to firestore
      await setDoc(doc(db, "users", userCred.user.uid), userData);
      await signOut(auth);

      // setuser state
      set({
        user: null,
        isAuthenticated: false,
        authError: null,
        isLoading: false,
      });
    } catch (error) {
      set({
        authError: error.message,
        isLoading: false,
      });
      throw error;
    }
  },

  //   login
  login: async (email,password) => {
    set({
      isLoading:true,
      authError:null
    })
  try {
     const userCred = await signInWithEmailAndPassword(auth,email,password)
     if(!userCred.user.emailVerified){
      await sendEmailVerification(userCred.user)
      await signOut(auth)
      throw new Error("please verify your email address before login")
     }
     const token = await userCred.user.getIdToken()
     await SecureStore.setItemAsync("usertoken",token)

    //  fetch user data from db\
    const userDocRef = doc(db,"users",userCred.user.uid)
     const userDoc = await getDoc(userDocRef)

    let userData = {
      uid:userCred.user.uid,
      email:userCred.user.email
    }

    if(userDoc.exists()){
      userData = {...userData, ...userDoc.data()}

    }
    set({
      user:userData,
      isAuthenticated:true,
      authError:null,
      isLoading:false
    })
  } catch (error) {
    set({
      authError:error.message,
      isLoading:false
    })
    throw error
  }

  },
  // logout
  logout:async () => {
    set({
      isLoading:false,
      authError:null
    })
    try {
      await signOut(auth)
      await SecureStore.deleteItemAsync("usertoken").catch(() => {})
      set({
        user:null,
        isAuthenticated:false
      })
    } catch (error) {
      set({
        authError:error.message
      })
      
    }
    finally{
      set({
        isLoading:false
      })
    }

  }

}));
