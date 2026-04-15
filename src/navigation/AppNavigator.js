// @shared navigation/AppNavigator.js — Main Route Registry
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { COLORS } from "../constants/colors";

// Screens
import EmployeeListScreen from "../features/employee/screens/EmployeeListScreen";
import AttendanceScreen from "../features/attendance/screens/AttendanceScreen";
import StatisticsScreen from "../features/statistics/screens/StatisticsScreen";
import AdminScreen from "../features/admin/screens/AdminScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 15,
          paddingTop: 10,
          borderRadius: 20,
          position: "absolute",
          bottom: 20,
          left: 15,
          right: 15,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.text.light,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === "Attendance") iconName = focused ? "calendar" : "calendar-outline";
          else if (route.name === "Employees") iconName = focused ? "people" : "people-outline";
          else if (route.name === "Stats") iconName = focused ? "bar-chart" : "bar-chart-outline";
          else if (route.name === "Admin") iconName = focused ? "settings" : "settings-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{ title: "Điểm danh" }}
      />
      <Tab.Screen
        name="Employees"
        component={EmployeeListScreen}
        options={{ title: "Nhân viên" }}
      />
      <Tab.Screen
        name="Stats"
        component={StatisticsScreen}
        options={{ title: "Thống kê" }}
      />
      <Tab.Screen
        name="Admin"
        component={AdminScreen}
        options={{ title: "Hệ thống" }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="Main" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
