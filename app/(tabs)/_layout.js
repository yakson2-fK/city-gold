import { Redirect, Tabs } from "expo-router";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator } from "react-native";
import { useAuthStore } from "../../config/useauthstore";

export default function TabLayout() {
  const isLoading =useAuthStore((state) => state.isLoading)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated )
 const  user = useAuthStore((state => state.user))

 if(isLoading && !isAuthenticated){
  return(
    <ActivityIndicator color={"blue"} size={"large"} style={{justifyContent:"center",alignItems:"center"}}/>
  )

 }
 if(!isAuthenticated || !user){
  return <Redirect href={"/"}/>

 }
  
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: 'red',
      tabBarInactiveTintColor: 'blue',}}>
      <Tabs.Screen
      name="feeds"
      options={{
        title: "Feeds",
        headerShown: false,
        tabBarIcon: () => <MaterialCommunityIcons name="home" size={24} color="black" />
      }}
      
      />
      <Tabs.Screen 
      name="enrol"
      options={{
        title: "Enrol",
        headerShown: false,
        tabBarIcon: () => <MaterialIcons name="add-circle" size={24} color="black" />
      }}
      />
      <Tabs.Screen
      name="students" 
      options={{
        title:"View Students",
        headerShown:false,
        tabBarIcon: () => <Ionicons name="people" size={24} color="black" />
        
      }}
      />
      <Tabs.Screen
      name="settings" 
      options={{
        title:"settings",
        headerShown:false,
        tabBarIcon: () => <MaterialIcons name="settings" size={24} color="black" />
      }}
      />
    </Tabs>
  );
}
