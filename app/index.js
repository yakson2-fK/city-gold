import { useAuthStore } from "@/config/useauthstore";
import { myColors } from "@/utility/appcolors";
import { MaterialIcons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useFormik } from "formik";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { appStyles } from "../utility/appstyles";

export default function Index() {
  const isLoading = useAuthStore((state) => state.isLoading);
  const login = useAuthStore((state) => state.login);
  const router = useRouter();
  const [visibility, setVisibility] = useState(false);

  const showvisibility = () => {
    setVisibility(!visibility);
  };

  const { handleBlur, handleSubmit, values, handleChange } = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    onSubmit: async (values) => {
      try {
        await login(values.email, values.password);
        router.replace("/(tabs)/feeds");
        Alert.alert("success", "welcome back ");
      } catch (error) {
        Alert.alert("error", "try again");
      }
    },
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView style={appStyles.authScreen}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={appStyles.inputview}
            keyboardShouldPersistTaps="handled"
          >
            <View style={appStyles.authForm}>
              <Text style={appStyles.authTitle}>Welcome back</Text>
              <Text style={appStyles.authSubtitle}>
                Sign in to CityGold.
              </Text>
              <View style={appStyles.fieldGroup}>
                <Text style={appStyles.fieldLabel}>Email address</Text>
                <TextInput
                  keyboardType="email-address"
                  placeholder="enter email"
                  style={appStyles.input}
                  value={values.email}
                  onChangeText={handleChange("email")}
                  onBlur={handleBlur("email")}
                />
              </View>
              <View style={appStyles.fieldGroup}>
                <Text style={appStyles.fieldLabel}>Password</Text>
                <View style={appStyles.passwordInputContainer}>
                  <TextInput
                    placeholder="enter password"
                    style={appStyles.passwordInput}
                    keyboardType="default"
                    secureTextEntry={!visibility}
                    value={values.password}
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                  />
                  <TouchableOpacity
                    onPress={showvisibility}
                    style={appStyles.passwordToggle}
                    accessibilityLabel={
                      visibility ? "Hide password" : "Show password"
                    }
                  >
                    <MaterialIcons
                      name={visibility ? "visibility-off" : "visibility"}
                      size={20}
                      color={myColors.navy}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleSubmit}
                style={appStyles.authButton}
              >
                {isLoading ? (
                  <ActivityIndicator size={"small"} color={"white"} />
                ) : (
                  <Text style={appStyles.authButtonText}>Log In</Text>
                )}
              </TouchableOpacity>
              <Link href={"/signup"} style={appStyles.authLink}>
                <Text style={appStyles.authLink}>
                  New here? Create an account
                </Text>
              </Link>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
