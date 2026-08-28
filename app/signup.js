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
import { signupValidation } from "../components/signuupvalidation";
import { useAuthStore } from "../config/useauthstore";
import { myColors } from "../utility/appcolors";
import { appStyles } from "../utility/appstyles";

export default function Signup() {
  const signup = useAuthStore((state) => state.signup);
  const isLoading = useAuthStore((state) => state.isLoading);
  const router = useRouter();
  const [visibility, setVisibility] = useState(false);

  const showVisibility = () => {
    setVisibility(!visibility);
  };

  const { handleChange, handleSubmit, handleBlur, errors, touched, values } =
    useFormik({
      initialValues: {
        email: "",
        password: "",
        fullname: "",
        staffid: "",
      },
      validationSchema: signupValidation,
      onSubmit: async (values) => {
        try {
          await signup(
            values.email,
            values.password,
            values.fullname,
            values.staffid,
          );
          router.replace("/");
          Alert.alert(
            "Sucess",
            "signup successful,please very your email to log in",
          );
        } catch (error) {
          Alert.alert("error", "Error signup user, try again", error.message);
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
              <Text style={appStyles.authTitle}>Create your account</Text>
              <Text style={appStyles.authSubtitle}>
                Join CityGold and get started.
              </Text>
              <View style={appStyles.fieldGroup}>
                <Text style={appStyles.fieldLabel}>Full name</Text>
                <TextInput
                  keyboardType="default"
                  placeholder="full name"
                  style={appStyles.input}
                  value={values.fullname}
                  onChangeText={handleChange("fullname")}
                  onBlur={handleBlur("fullname")}
                />
                <View>
                  {touched.fullname && errors.fullname && (
                    <Text>{errors.fullname}</Text>
                  )}
                </View>
              </View>
              <View style={appStyles.fieldGroup}>
                <Text style={appStyles.fieldLabel}>Email address</Text>
                <TextInput
                  keyboardType="default"
                  placeholder="enter email"
                  style={appStyles.input}
                  value={values.email}
                  onChangeText={handleChange("email")}
                  onBlur={handleBlur("email")}
                />
                <View>
                  {touched.email && errors.email && <Text>{errors.email}</Text>}
                </View>
              </View>
              <View style={appStyles.fieldGroup}>
                <Text style={appStyles.fieldLabel}>Staff ID</Text>
                <TextInput
                  keyboardType="numeric"
                  placeholder="staff id"
                  style={appStyles.input}
                  value={values.staffid}
                  onChangeText={handleChange("staffid")}
                  onBlur={handleBlur("staffid")}
                />
                <View>
                  {touched.staffid && errors.staffid && (
                    <Text>{errors.staffid}</Text>
                  )}
                </View>
              </View>
              <View style={appStyles.fieldGroup}>
                <Text style={appStyles.fieldLabel}>Password</Text>
                <View style={appStyles.passwordInputContainer}>
                  <TextInput
                    placeholder="password"
                    style={appStyles.passwordInput}
                    keyboardType="default"
                    secureTextEntry={!visibility}
                    value={values.password}
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                  />
                  <TouchableOpacity
                    onPress={showVisibility}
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
                <View>
                  {touched.password && errors.password && (
                    <Text>{errors.password}</Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                onPress={handleSubmit}
                style={appStyles.authButton}
              >
                {isLoading ? (
                  <ActivityIndicator size={"small"} color={"white"} />
                ) : (
                  <Text style={appStyles.authButtonText}>Create account</Text>
                )}
              </TouchableOpacity>
              <Link href="/" style={appStyles.authLink}>
                <Text style={appStyles.authLink}>
                  Already have an account? Log in
                </Text>
              </Link>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
