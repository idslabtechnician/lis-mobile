import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from "react-native";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../theme/colors";
import { CheckCircle2, Home, Mail, UserCheck, Clock3 } from "lucide-react-native";

export default function ConfirmationScreen({ navigation }: { navigation: any }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <CheckCircle2 size={90} color={COLORS.primary} strokeWidth={2} />
        </View>
        
        <Text style={styles.title}>You're All Set!</Text>
        <Text style={styles.subtitle}>
          Your request is now in the hands of our lab technician. We'll let you know as soon as it's ready.
        </Text>

        <View style={styles.timelineCard}>
          <Text style={styles.infoTitle}>What to expect next</Text>
          
          <View style={styles.timelineItem}>
            <View style={styles.timelineDotContainer}>
              <View style={styles.timelineDotPrimary}>
                <UserCheck size={14} color={COLORS.white} />
              </View>
              <View style={styles.timelineLine} />
            </View>
            <View style={styles.timelineTextContainer}>
              <Text style={styles.stepTitle}>Technician Review</Text>
              <Text style={styles.stepDesc}>They'll check the equipment and slot availability.</Text>
            </View>
          </View>

          <View style={styles.timelineItem}>
            <View style={styles.timelineDotContainer}>
              <View style={styles.timelineDot}>
                <Mail size={14} color={COLORS.primary} />
              </View>
              <View style={styles.timelineLine} />
            </View>
            <View style={styles.timelineTextContainer}>
              <Text style={styles.stepTitle}>Email Notification</Text>
              <Text style={styles.stepDesc}>Watch your inbox for a confirmation link.</Text>
            </View>
          </View>

          <View style={[styles.timelineItem, { paddingBottom: 0 }]}>
            <View style={styles.timelineDotContainer}>
              <View style={styles.timelineDot}>
                <Clock3 size={14} color={COLORS.primary} />
              </View>
            </View>
            <View style={styles.timelineTextContainer}>
              <Text style={styles.stepTitle}>Final Confirmation</Text>
              <Text style={styles.stepDesc}>Confirm within 12 hours once you get the email!</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.homeBtn}
          onPress={() => navigation.popToTop()}
          activeOpacity={0.8}
        >
          <Home size={20} color={COLORS.white} />
          <Text style={styles.homeBtnText}>Return to Dashboard</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#fff1f1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.secondary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 48,
  },
  infoBox: {
    backgroundColor: COLORS.background,
    width: "100%",
    borderRadius: 24,
    padding: 24,
    marginBottom: 48,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.secondary,
    marginBottom: 20,
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    textAlign: "center",
    lineHeight: 24,
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 12,
  },
  stepText: {
    fontSize: 14,
    color: COLORS.textMain,
    fontWeight: "500",
  },
  homeBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 20,
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  homeBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
    marginLeft: 12,
  },
  timelineCard: {
    backgroundColor: "#ffffff",
    width: "100%",
    borderRadius: 24,
    padding: 24,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  timelineItem: {
    flexDirection: "row",
    paddingBottom: 20,
  },
  timelineDotContainer: {
    alignItems: "center",
    marginRight: 16,
  },
  timelineDotPrimary: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#fff1f1",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  timelineLine: {
    position: "absolute",
    top: 28,
    width: 2,
    height: "100%",
    backgroundColor: "#f0f0f0",
    zIndex: 1,
  },
  timelineTextContainer: {
    flex: 1,
    paddingTop: 2,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
});
