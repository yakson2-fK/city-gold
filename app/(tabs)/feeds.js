import { Link } from "expo-router";
import { useState } from "react";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { courseData } from "../../assets/localdata/course";
import { myColors } from "../../utility/appcolors";
import { appStyles } from "../../utility/appstyles";

export default function Feeds() {
  const [selectedText, setSelectedText] = useState(null);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: myColors.yellow }}>
        <View style={appStyles.CourseView}>
          <Text
            style={{
              fontSize: 30,
              color: myColors.navy,
              fontWeight: "600",
              letterSpacing: 0.3,
              fontFamily: "Canilera DEMO",
            }}
          >
            COURSES
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <FlatList
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            data={courseData}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              return (
                <View style={appStyles.flatcard}>
                  <View>
                    <Image style={appStyles.flatimg} source={item.courseImg} />

                    <View style={appStyles.items}>
                      <Text
                        style={{
                          fontSize: 12,
                          color: myColors.orange,
                          fontWeight: "700",
                          letterSpacing: 1,
                        }}
                      >
                        FEATURED COURSE
                      </Text>
                      <Text
                        style={{
                          fontSize: 20,
                          color: myColors.navy,
                          fontWeight: "800",
                          marginTop: 5,
                        }}
                      >
                        {item.courseNAME}
                      </Text>
                      <Pressable
                        onPress={() =>
                          setSelectedText(
                            selectedText === item.id ? null : item.id,
                          )
                        }
                        style={{ marginTop: 10 }}
                      >
                        <Text style={{ color: "#526071", lineHeight: 21 }}>
                          {selectedText === item.id
                            ? item.courseDiscription
                            : `${item.courseDiscription.slice(0, 80)}...`}
                        </Text>
                        <Text
                          style={{
                            color: myColors.navy,
                            fontWeight: "700",
                            marginTop: 6,
                          }}
                        >
                          {selectedText === item.id ? "Show less" : "Read more"}
                        </Text>
                      </Pressable>
                    </View>

                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        paddingHorizontal: 18,
                        paddingBottom: 18,
                      }}
                    >
                      <Text
                        style={{
                          color: "#526071",
                          fontSize: 12,
                          fontWeight: "700",
                        }}
                      >
                        COURSE PRICE{"\n"}
                        <Text style={{ color: myColors.navy, fontSize: 16 }}>
                          ₦{item.coursePrice.toLocaleString()}
                        </Text>
                      </Text>
                      <View style={appStyles.button}>
                        <Link
                          href={{
                            pathname: "(tabs)/enrol",
                            params: {
                              coursename: item.courseNAME,
                              price: item.coursePrice,
                            },
                          }}
                        >
                          <Text style={{ color: "white", fontWeight: "700" }}>
                            {item.cta}
                          </Text>
                        </Link>
                        
                      </View>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
