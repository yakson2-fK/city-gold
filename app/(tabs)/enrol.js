import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import RNPickerSelect from "react-native-picker-select";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { courseData } from "../../assets/localdata/course";
import { UserGender } from "../../assets/localdata/usergender";
import { myColors } from "../../utility/appcolors";
import { appStyles } from "../../utility/appstyles";
// import { Host, DateTimePicker } from "expo-system-ui";
import RNDateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebaseconfig";

export default function Enrolment() {
  const {
    price,
    coursename,
    studentId,
    firstname: initialFirstName,
    lastname: initialLastName,
    address: initialAddress,
    email: initialEmail,
    phone: initialPhone,
    gender: initialGender,
    course: initialCourse,
    startDate: initialStartDate,
    endDate: initialEndDate,
    imageUri,
  } = useLocalSearchParams();

  const [firstname, setFirstName] = useState(initialFirstName || "");
  const [lastname, setLastName] = useState(initialLastName || "");
  const insets = useSafeAreaInsets();
  const [address, setAddress] = useState(initialAddress || "");
  const [email, setEmail] = useState(initialEmail || "");
  const [phone, setPhone] = useState(initialPhone || "");
  const [gender, setGender] = useState(initialGender || "");
  const [course, setCourse] = useState(initialCourse || coursename || "");
  const [startDate, setStartDate] = useState(
    initialStartDate ? new Date(initialStartDate) : new Date(),
  );
  const [endDate, setEndDate] = useState(
    initialEndDate ? new Date(initialEndDate) : new Date(),
  );
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [image, setImage] = useState(imageUri ? { uri: imageUri } : null);
  const [isloading, setIsLoading] = useState(false);

  const router = useRouter();

  // handle image upload
  const handleImageUpload = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission to access media library is required!");
        return;
      }
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });
      if (!result.canceled) {
        setImage(result.assets[0]);
        Alert.alert("Image selected successfully!");
      }
    } catch (error) {
      Alert.alert("Error selecting image: ", error);
    }
  };

  const clearForm = () => {
    setFirstName("");
    setLastName("");
    setAddress("");
    setEmail("");
    setPhone("");
    setGender("");
    setCourse("");
    setStartDate(new Date());
    setEndDate(new Date());
    setImage(null);
    setShowStartPicker(false);
    setShowEndPicker(false);
  };

  // hnadle Enrolement
  const HandleEnrolement = async () => {
    if (!firstname.trim() || !lastname.trim() || !email.trim()) {
      Alert.alert("error", "please fill all fields");
      return;
    }

    try {
      const studentBioData = {
        firstname: firstname.trim(),
        lastname: lastname.trim(),
        address: address.trim(),
        email: email.trim(),
        phone: phone.trim(),
        gender: gender,
        price: Number(price),
        course: course,
        startDate: startDate.toISOString(),
        setEndDate: endDate.toISOString(),
        uri: image?.uri || null,
        createdAt: new Date().getTime(),
      };

      setIsLoading(true);
      if (studentId) {
        await updateDoc(doc(db, "studentdata", studentId), studentBioData);
      } else {
        await addDoc(collection(db, "studentdata"), studentBioData);
      }
      clearForm();
      Alert.alert("Success", "Student Enroled sucessfully", [
        { text: "okay", onPress: () => router.push("/(tabs)/students") },
      ]);
      setIsLoading(false);
    } catch (error) {
      Alert.alert("ERRROR", "STUDENT ENROLMENT FAILED");
      console.log("vmfvmm", error);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7FA" }}>
        <KeyboardAvoidingView
          keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 30 : 0}
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          >
            <View style={appStyles.formHeader}>
              <View style={appStyles.headerAccent} />
              <Text style={appStyles.title}>ENROLMENT</Text>
              <Text style={appStyles.formSubtitle}>
                Build your student profile and choose a course to get started.
              </Text>
            </View>
            <View style={appStyles.imageview}>
              <TouchableOpacity
                onPress={handleImageUpload}
                style={appStyles.avatarPicker}
              >
                {image?.uri ? (
                  <Image
                    source={{ uri: image.uri }}
                    style={appStyles.profileImage}
                  />
                ) : (
                  <Ionicons
                    name="person-circle-outline"
                    size={118}
                    color={myColors.navy}
                  />
                )}
                <View style={appStyles.cameraBadge}>
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
              <Text style={appStyles.photoHint}>
                Tap to add a profile photo
              </Text>
            </View>
            <View style={appStyles.inputview}>
              <Text style={appStyles.sectionLabel}>PERSONAL DETAILS</Text>
              <TextInput
                keyboardType="default"
                placeholder="Enter first name"
                placeholderTextColor={"black"}
                style={appStyles.input}
                value={firstname}
                onChangeText={(text) => setFirstName(text)}
              />
              <TextInput
                keyboardType="default"
                placeholder="Enter last name"
                placeholderTextColor={"black"}
                style={appStyles.input}
                value={lastname}
                onChangeText={(text) => setLastName(text)}
              />
              <Text style={appStyles.sectionLabel}>COURSE DETAILS</Text>
              <View style={appStyles.courseSection}>
                <RNPickerSelect
                  value={course}
                  onValueChange={(value) => setCourse(value)}
                  placeholder={{ label: "Select Course", value: null }}
                  items={courseData.map((item) => ({
                    label: item.courseNAME,
                    value: item.courseNAME,
                  }))}
                  style={{
                    container: { marginVertical: 8 },
                    inputIOS: appStyles.pickerInputIOS,
                    inputAndroid: appStyles.pickerInputAndroid,
                    placeholder: { color: "#888" },
                    iconContainer: { top: 14, right: 12 },
                  }}
                  // Icon={() => (
                  //   <Ionicons name="chevron-down" size={20} color="#666" />
                  // )}
                />
                <View>
                  {course ? (
                    <Text style={appStyles.priceText}>
                      COURSE FEE{" "}
                      {`₦${courseData
                        .find((item) => item.courseNAME === course)
                        ?.coursePrice.toLocaleString()}`}
                    </Text>
                  ) : null}
                </View>
                <RNPickerSelect
                  value={gender}
                  onValueChange={(value) => setGender(value)}
                  items={UserGender}
                  placeholder={{ label: "Select Gender", value: null }}
                  style={{
                    container: { marginVertical: 8 },
                    inputIOS: appStyles.pickerInputIOS,
                    inputAndroid: appStyles.pickerInputAndroid,
                    placeholder: { color: "#888" },
                    iconContainer: { top: 14, right: 12 },
                  }}
                  // Icon={() => (
                  //   <Ionicons name="chevron-down" size={20} color="#666" />
                  // )}
                />
                <View
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    alignItems: "center",
                    marginVertical: 8,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => setShowStartPicker(true)}
                    style={appStyles.dateButton}
                  >
                    <Text style={{ color: myColors.navy }}>
                      Start: {startDate.toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setShowEndPicker(true)}
                    style={appStyles.dateButton}
                  >
                    <Text style={{ color: myColors.navy }}>
                      End: {endDate.toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>
                </View>
                {showStartPicker && (
                  <RNDateTimePicker
                    value={startDate}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(event, selectedDate) => {
                      setShowStartPicker(Platform.OS === "ios");
                      if (selectedDate) setStartDate(selectedDate);
                    }}
                  />
                )}
                {showEndPicker && (
                  <RNDateTimePicker
                    value={endDate}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(event, selectedDate) => {
                      setShowEndPicker(Platform.OS === "ios");
                      if (selectedDate) setEndDate(selectedDate);
                    }}
                  />
                )}
              </View>

              <Text style={appStyles.sectionLabel}>CONTACT DETAILS</Text>
              <TextInput
                keyboardType="default"
                placeholder="address"
                placeholderTextColor={"black"}
                style={appStyles.input}
                value={address}
                onChangeText={(text) => setAddress(text)}
                multiline={true}
              />
              <TextInput
                keyboardType="email-address"
                placeholder="Email"
                placeholderTextColor={"black"}
                style={appStyles.input}
                value={email}
                onChangeText={(text) => setEmail(text)}
              />
              <TextInput
                keyboardType="phone-pad"
                placeholder="phone"
                placeholderTextColor={"black"}
                style={appStyles.input}
                value={phone}
                onChangeText={(text) => setPhone(text)}
              />
              <View style={appStyles.submitWrap}>
                <TouchableOpacity
                  onPress={HandleEnrolement}
                  style={appStyles.submitButton}
                >
                  {isloading ? (
                    <ActivityIndicator size={16} color="red" />
                  ) : (
                    <Text style={appStyles.submitText}>Complete enrolment</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
