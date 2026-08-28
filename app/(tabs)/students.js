import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../config/firebaseconfig";
import { myColors } from "../../utility/appcolors";
import { useAuthStore } from "../../config/useauthstore";

const formatDate = (value) => {
  if (!value) return "Not set";

  const date = value?.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const getInitials = (student) =>
  `${student.firstname?.[0] || ""}${student.lastname?.[0] || ""}`.toUpperCase() ||
  "?";

export default function Students() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    const studentsQuery = query(
      collection(db, "studentdata"),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(
      studentsQuery,
      (snapshot) => {
        setStudents(
          snapshot.docs.map((student) => ({
            id: student.id,
            ...student.data(),
          })),
        );
        setError("");
        setIsLoading(false);
      },
      (snapshotError) => {
        console.error("Unable to listen for students", snapshotError);
        setError("We could not load the student records.");
        setIsLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const renderStudent = ({ item }) => {
    const imageUri =
      typeof item.uri === "string"
        ? item.uri
        : typeof item.uri?.uri === "string"
          ? item.uri.uri
          : typeof item.Image?.uri === "string"
            ? item.Image.uri
            : typeof item.image?.uri === "string"
              ? item.image.uri
              : typeof item.image === "string"
                ? item.image
                : null;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.initials}>{getInitials(item)}</Text>
            </View>
          )}
          <View style={styles.identity}>
            <Text style={styles.name} numberOfLines={1}>
              {item.firstname || "Unnamed"} {item.lastname || "student"}
            </Text>
            <Text style={styles.course} numberOfLines={1}>
              {item.course || "Course not selected"}
            </Text>
          </View>
          <View style={styles.status}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Enrolled</Text>
          </View>
          <Pressable
            onPress={() => setSelectedStudent(item)}
            style={styles.moreButton}
            accessibilityLabel={`Manage ${item.firstname || "student"}`}
          >
            <Ionicons
              name="ellipsis-vertical"
              size={20}
              color={myColors.navy}
            />
          </Pressable>
        </View>

        <View style={styles.details}>
          <View style={styles.detail}>
            <Ionicons name="mail-outline" size={17} color={myColors.navy} />
            <Text style={styles.detailText} numberOfLines={1}>
              {item.email || "No email"}
            </Text>
          </View>
          <View style={styles.detail}>
            <Ionicons name="call-outline" size={17} color={myColors.navy} />
            <Text style={styles.detailText}>
              {item.phone || "No phone number"}
            </Text>
          </View>
          <View style={styles.detail}>
            <Ionicons name="location-outline" size={17} color={myColors.navy} />
            <Text style={styles.detailText} numberOfLines={2}>
              {item.address || "No address"}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View>
            <Text style={styles.footerLabel}>ENROLMENT PERIOD</Text>
            <Text style={styles.footerValue}>
              {formatDate(item.startDate)} -{" "}
              {formatDate(item.endDate || item.setEndDate)}
            </Text>
          </View>
          <Text style={styles.gender}>{item.gender || "Gender not set"}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.heading}>
          <View>
            <Text style={styles.eyebrow}>DIRECTORY</Text>
            <Text style={styles.title}>Students</Text>
            <Text style={styles.subtitle}>
              {students.length} enrolled student
              {students.length === 1 ? "" : "s"}
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Refresh students"
            onPress={() => setError("")}
            style={styles.refreshButton}
          >
            <Ionicons name="refresh" size={21} color={myColors.navy} />
          </Pressable>
        </View>
        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={myColors.orange} />
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Ionicons
              name="cloud-offline-outline"
              size={42}
              color={myColors.navy}
            />
            <Text style={styles.stateTitle}>{error}</Text>
            <Pressable onPress={() => setError("")} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={students}
            renderItem={renderStudent}
            keyExtractor={(item) => item.id}
            contentContainerStyle={
              students.length ? styles.list : styles.emptyList
            }
            refreshControl={
              <RefreshControl
                refreshing={false}
                onRefresh={() => setError("")}
                tintColor={myColors.orange}
              />
            }
            ListEmptyComponent={
              <View style={styles.centerState}>
                <Ionicons
                  name="people-outline"
                  size={52}
                  color={myColors.sage}
                />
                <Text style={styles.stateTitle}>No students yet</Text>
                <Text style={styles.stateText}>
                  Completed enrolments will appear here.
                </Text>
              </View>
            }
          />
        )}
        <Modal
          visible={!!selectedStudent}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedStudent(null)}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setSelectedStudent(null)}
          >
            <Pressable
              style={styles.modalCard}
              onPress={(event) => event.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalEyebrow}>STUDENT DETAILS</Text>
                  <Text style={styles.modalTitle}>
                    {selectedStudent?.firstname || "Unnamed"}{" "}
                    {selectedStudent?.lastname || "student"}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setSelectedStudent(null)}
                  accessibilityLabel="Close"
                >
                  <Ionicons name="close" size={24} color={myColors.navy} />
                </Pressable>
              </View>
              <View style={styles.periodBox}>
                <Text style={styles.footerLabel}>ENROLMENT PERIOD</Text>
                <Text style={styles.periodValue}>
                  {formatDate(selectedStudent?.startDate)} -{" "}
                  {formatDate(
                    selectedStudent?.endDate || selectedStudent?.setEndDate,
                  )}
                </Text>
              </View>
              <View style={styles.modalActions}>
                <Pressable
                  style={styles.editButton}
                  onPress={() => {
                    const student = selectedStudent;
                    if (!student) return;
                    setSelectedStudent(null);
                    router.push({
                      pathname: "(tabs)/enrol",
                      params: {
                        studentId: student.id,
                        firstname: student.firstname || "",
                        lastname: student.lastname || "",
                        address: student.address || "",
                        email: student.email || "",
                        phone: student.phone || "",
                        gender: student.gender || "",
                        course: student.course || "",
                        price: student.price || "",
                        startDate: student.startDate || "",
                        endDate: student.endDate || student.setEndDate || "",
                        imageUri: student.uri || "",
                      },
                    });
                  }}
                >
                  <Ionicons name="create-outline" size={18} color="#FFFFFF" />
                 {isLoading ? (<ActivityIndicator size={"small"} color={myColors.yellow}/>) : (<Text style={styles.actionText}>Edit</Text>)}
                </Pressable>
                <Pressable
                  style={styles.deleteButton}
                  onPress={() => {
                    const student = selectedStudent;
                    if (!student) return;
                    Alert.alert(
                      "Delete student",
                      "This record will be permanently deleted.",
                      [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Delete",
                          style: "destructive",
                          onPress: async () => {
                            await deleteDoc(doc(db, "studentdata", student.id));
                            setSelectedStudent(null);
                          },
                        },
                      ],
                    );
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
                 {isLoading ? (<ActivityIndicator size={"small"} color={myColors.yellow}/>):( <Text style={styles.actionText}>Delete</Text>)}
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F4ED" },
  heading: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  eyebrow: {
    color: myColors.orange,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.6,
  },
  title: {
    color: myColors.navy,
    fontSize: 34,
    fontWeight: "800",
    marginTop: 3,
  },
  subtitle: { color: "#687079", fontSize: 14, marginTop: 3 },
  refreshButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 11,
    elevation: 2,
  },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  emptyList: { flexGrow: 1 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginBottom: 14,
    padding: 16,
    shadowColor: myColors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardHeader: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 58, height: 58, borderRadius: 29 },
  avatarFallback: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: myColors.yellow,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: { color: myColors.navy, fontSize: 20, fontWeight: "800" },
  identity: { flex: 1, marginLeft: 12, marginRight: 8 },
  name: { color: myColors.navy, fontSize: 18, fontWeight: "800" },
  course: {
    color: myColors.orange,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 4,
  },
  status: { alignItems: "flex-end" },
  statusDot: {
    backgroundColor: "#3C9A69",
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  statusText: { color: "#3C9A69", fontSize: 11, fontWeight: "700" },
  moreButton: { padding: 6, marginLeft: 4 },
  details: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#ECEBE5",
    marginTop: 15,
    paddingVertical: 12,
    gap: 9,
  },
  detail: { flexDirection: "row", alignItems: "center", gap: 9 },
  detailText: { color: "#59636A", flex: 1, fontSize: 13 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 13,
  },
  footerLabel: {
    color: "#8A9195",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  footerValue: {
    color: myColors.navy,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
  },
  gender: {
    color: myColors.sage,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  stateTitle: {
    color: myColors.navy,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 12,
  },
  stateText: {
    color: "#687079",
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
  },
  retryButton: {
    backgroundColor: myColors.navy,
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 16,
  },
  retryText: { color: "#FFFFFF", fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(19, 52, 88, 0.38)",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 22,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  modalEyebrow: {
    color: myColors.orange,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  modalTitle: {
    color: myColors.navy,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 5,
  },
  periodBox: {
    backgroundColor: myColors.yellow,
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
  },
  periodValue: {
    color: myColors.navy,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 6,
  },
  modalActions: { flexDirection: "row", gap: 12, marginTop: 18 },
  editButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: myColors.navy,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  deleteButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#B42318",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  actionText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
});
