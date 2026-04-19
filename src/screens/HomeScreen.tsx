import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { COLORS, SPACING } from "../theme/colors";
import {
  Calendar,
  Plus,
  ChevronRight,
  Bell,
  Beaker,
  ArrowRight,
  Info,
  AlertCircle,
} from "lucide-react-native";
import Logo from "../../assets/ids_logo.svg";

export default function HomeScreen({ navigation }: { navigation: any }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <View style={styles.logoWrapper}>
            <Logo
              width={180}
              height={180}
              style={[styles.logoBackground, { opacity: 0.15 }]}
            />
          </View>
          <View style={styles.titleWrapper}>
            <Text style={styles.welcomeText}>Hello Student!</Text>
            <Text style={styles.brandText}>IDS Laboratory</Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {/* Hero Reservation Card */}
        <TouchableOpacity
          style={styles.heroCard}
          onPress={() => navigation.navigate("Reservation")}
          activeOpacity={0.8}
        >
          <View style={styles.heroContent}>
            <View style={styles.heroTextSection}>
              <Text style={styles.heroTitle}>New Reservation</Text>
              <Text style={styles.heroSubtitle}>
                Book your laboratory slot & equipment in seconds
              </Text>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>Get Started</Text>
                <ArrowRight size={14} color={COLORS.primary} strokeWidth={3} />
              </View>
            </View>
            <View style={styles.heroIconWrapper}>
              <Beaker
                size={80}
                color={COLORS.white}
                opacity={0.2}
                strokeWidth={1}
              />
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>System Updates</Text>
        </View>

        {/* First Update: Crucial */}
        <View style={styles.updateCard}>
          <View style={styles.updateIconCircle}>
            <Info size={20} color={COLORS.primary} />
          </View>
          <View style={styles.updateContent}>
            <Text style={styles.updateTitle}>Crucial: Confirm your slot</Text>
            <Text style={styles.updateText}>
              Check your Gmail after technician approval. You must click the
              link within 12 hours to secure your reservation!
            </Text>
          </View>
        </View>

        {/* Second Update: Note */}
        <View style={styles.updateCard}>
          <View style={[styles.updateIconCircle, { backgroundColor: "#f0f0f0" }]}>
            <Bell size={20} color={COLORS.textMuted} />
          </View>
          <View style={styles.updateContent}>
            <Text style={styles.updateTitle}>
              Note: Lab Technician Availability
            </Text>
            <Text style={styles.updateText}>
              Lab Technicians are only available from 8:00 AM to 5:00 PM.
            </Text>
            <View style={styles.yellowNote}>
              <Text style={styles.yellowNoteText}>
                Notice: Please bring your own laboratory gown and wear your ID
                at all times.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 30,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    width: "100%",
    height: 100,
    justifyContent: "center",
  },
  logoWrapper: {
    position: "absolute",
    top: -20,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: -1,
  },
  titleWrapper: {
    alignItems: "center",
    zIndex: 1,
  },
  logoBackground: {
    width: 200,
    height: 200,
  },
  welcomeText: {
    fontSize: 16,
    color: COLORS.textMuted,
    fontWeight: "600",
    textAlign: "center",
  },
  brandText: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.primary,
    textAlign: "center",
    marginTop: -4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    marginBottom: 32,
    overflow: "hidden",
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  heroContent: {
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroTextSection: {
    flex: 1,
    zIndex: 2,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.white,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.8)",
    lineHeight: 18,
    marginBottom: 16,
  },
  heroBadge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
  heroBadgeText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
    marginRight: 4,
    textTransform: "uppercase",
  },
  heroIconWrapper: {
    position: "absolute",
    right: -10,
    bottom: -10,
    zIndex: 1,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.secondary,
  },
  updateCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#f0f0f0",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    marginBottom: 16,
  },
  updateIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff1f1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  updateContent: {
    flex: 1,
  },
  updateTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 4,
  },
  updateText: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  updateDivider: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginVertical: 12,
  },
  yellowNote: {
    backgroundColor: "#fef9c3",
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  yellowNoteText: {
    flex: 1,
    fontSize: 12,
    color: "#854d0e",
    fontWeight: "500",
    lineHeight: 16,
  },
});
