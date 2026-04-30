import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Calendar } from "react-native-calendars";
import {
  TextInput,
  Button,
  Portal,
  Dialog,
  List,
  Checkbox,
} from "react-native-paper";
import { COLORS, SPACING } from "../theme/colors";
import {
  getInventoryItems,
  createReservation,
  getAcceptedReservations,
} from "../services/api";
import {
  Calendar as CalendarIcon,
  Clock,
  Package,
  User,
  ArrowLeft,
} from "lucide-react-native";

export default function ReservationScreen({ navigation }: { navigation: any }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<any[]>([]);
  const [existingReservations, setExistingReservations] = useState<any[]>([]);
  const [allReservations, setAllReservations] = useState<any[]>([]);
  const [markedDates, setMarkedDates] = useState<any>({});
  const [studentInfo, setStudentInfo] = useState({
    name: "",
    studentId: "",
    email: "",
    section: "",
    yearLevel: "",
    labSessionType: "Chemistry",
    purpose: "",
  });
  const [startTime, setStartTime] = useState("07:30");
  const [endTime, setEndTime] = useState("17:00");
  const [startTimeVisible, setStartTimeVisible] = useState(false);
  const [endTimeVisible, setEndTimeVisible] = useState(false);
  const [noEquipment, setNoEquipment] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [fetchingItems, setFetchingItems] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const errors = {
    date: !selectedDate,
    name: !studentInfo.name.trim(),
    studentId: !studentInfo.studentId.trim(),
    email:
      !studentInfo.email.trim() ||
      !studentInfo.email.toLowerCase().endsWith("@g.msuiit.edu.ph"),
    section: !studentInfo.section.trim(),
    yearLevel: !studentInfo.yearLevel.trim(),
    items: !noEquipment && selectedItems.length === 0,
  };

  const generateTimeSlots = () => {
    const slots = [];
    // Start from 7:30 AM
    slots.push("07:30");
    // Generate from 8:00 AM to 5:00 PM (17:00)
    for (let h = 8; h <= 17; h++) {
      const hour = h.toString().padStart(2, "0");
      slots.push(`${hour}:00`);
      if (h < 17) slots.push(`${hour}:30`);
    }
    return slots;
  };
  const timeSlots = generateTimeSlots();

  const [visible, setVisible] = useState(false);
  const showDialog = () => setVisible(true);
  const hideDialog = () => setVisible(false);

  const getAvailableStock = (item: any) => {
    if (item.type !== "Equipment") return item.availableQuantity;

    let baseIntact = item.availableQuantity;
    allReservations.forEach((r) => {
      const entry = r.items.find(
        (i: any) => (i.item._id || i.item) === item._id,
      );
      if (entry) baseIntact += entry.quantity;
    });

    if (!selectedDate || !startTime || !endTime) {
      return item.availableQuantity;
    }

    const targetStart = new Date(`${selectedDate}T${startTime}:00`);
    const targetEnd = new Date(`${selectedDate}T${endTime}:00`);

    let overlap = 0;
    allReservations.forEach((r) => {
      const rStart = new Date(r.startTime);
      const rEnd = new Date(r.endTime);
      if (rStart < targetEnd && rEnd > targetStart) {
        const entry = r.items.find(
          (i: any) => (i.item._id || i.item) === item._id,
        );
        if (entry) overlap += entry.quantity;
      }
    });

    return Math.max(0, baseIntact - overlap);
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      setFetchingItems(true);
      setFetchError(false);
      try {
        const [itemsRes, reservationsRes] = await Promise.all([
          getInventoryItems(),
          getAcceptedReservations(),
        ]);

        if (itemsRes.success) setItems(itemsRes.data);
        if (reservationsRes.data) setAllReservations(reservationsRes.data);

        // Mark dates on calendar that have reservations
        const marks: any = {};
        reservationsRes.data.forEach((res: any) => {
          const date = new Date(res.startTime).toISOString().split("T")[0];
          marks[date] = { marked: true, dotColor: COLORS.primary };
        });
        setMarkedDates(marks);
      } catch (err) {
        console.error("Failed to fetch initial data", err);
        setFetchError(true);
      } finally {
        setFetchingItems(false);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      const fetchSchedule = async () => {
        try {
          const res = await getAcceptedReservations();
          const filtered = res.data.filter(
            (r: any) =>
              new Date(r.startTime).toISOString().split("T")[0] ===
              selectedDate,
          );
          setExistingReservations(filtered);
        } catch (err) {
          console.error("Failed to fetch schedule", err);
        }
      };
      fetchSchedule();
    }
  }, [selectedDate]);

  const toggleNoEquipment = () => {
    if (!noEquipment) {
      setSelectedItems([]);
    }
    setNoEquipment(!noEquipment);
  };

  const handleRetry = async () => {
    setFetchingItems(true);
    setFetchError(false);
    try {
      const [itemsRes, reservationsRes] = await Promise.all([
        getInventoryItems(),
        getAcceptedReservations(),
      ]);

      if (itemsRes.success) setItems(itemsRes.data);
      if (reservationsRes.data) setAllReservations(reservationsRes.data);

      const marks: any = {};
      reservationsRes.data.forEach((res: any) => {
        const date = new Date(res.startTime).toISOString().split("T")[0];
        marks[date] = { marked: true, dotColor: COLORS.primary };
      });
      setMarkedDates(marks);
    } catch (err) {
      setFetchError(true);
    } finally {
      setFetchingItems(false);
    }
  };

  const toggleItem = (item: any) => {
    const exists = selectedItems.find((i) => i.item === item._id);
    if (exists) {
      setSelectedItems(selectedItems.filter((i) => i.item !== item._id));
    } else {
      const max = getAvailableStock(item);
      if (max === 0) {
        Alert.alert(
          "Out of Stock",
          "This item is not available for the selected time.",
        );
        return;
      }
      setSelectedItems([
        ...selectedItems,
        {
          item: item._id,
          name: item.name,
          quantity: 1,
          unit: item.unit || "pcs",
        },
      ]);
      setNoEquipment(false);
    }
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setSelectedItems((prev) =>
      prev.map((i) => {
        if (i.item === itemId) {
          const itemData = items.find((it) => it._id === itemId);
          const max = itemData ? getAvailableStock(itemData) : 99;
          const nextQty = Math.max(1, Math.min(max, i.quantity + delta));
          return { ...i, quantity: nextQty };
        }
        return i;
      }),
    );
  };

  const handleSubmit = async () => {
    if (Object.values(errors).some((v) => v)) {
      setShowErrors(true);
      Alert.alert(
        "Missing Information",
        "Please fill in all required fields and select items (or select [N/A]).",
      );
      return;
    }

    for (const item of selectedItems) {
      const itemData = items.find((it) => it._id === item.item);
      const currentAvailable = itemData ? getAvailableStock(itemData) : 0;
      if (item.quantity > currentAvailable) {
        Alert.alert(
          "Stock Issue",
          `Not enough availability for ${item.name} on the selected time slot. Please adjust quantities or choose a different time.`,
        );
        return;
      }
    }

    setLoading(true);
    try {
      const reservationData = {
        studentInfo,
        items: selectedItems.map((i) => ({
          item: i.item,
          quantity: i.quantity,
        })),
        startTime: new Date(`${selectedDate}T${startTime}:00`),
        endTime: new Date(`${selectedDate}T${endTime}:00`),
      };

      const res = await createReservation(reservationData);
      if (res.success) {
        navigation.navigate("Confirmation");
      }
    } catch (err) {
      Alert.alert("Error", "Failed to submit reservation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Reservation</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Make a Reservation</Text>

        {/*  Date Selection */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CalendarIcon size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Select Date</Text>
          </View>
          <Calendar
            onDayPress={(day: any) => setSelectedDate(day.dateString)}
            markedDates={{
              ...markedDates,
              [selectedDate]: {
                ...markedDates[selectedDate],
                selected: true,
                selectedColor: COLORS.primary,
              },
            }}
            theme={{
              todayTextColor: COLORS.primary,
              arrowColor: COLORS.primary,
              selectedDayBackgroundColor: COLORS.primary,
            }}
          />
          {showErrors && errors.date && (
            <Text style={styles.errorText}>Please select a date</Text>
          )}

          {selectedDate ? (
            <View style={styles.timeSection}>
              <Text style={styles.timeSectionTitle}>Select Time Slot</Text>

              <View style={styles.timePickerContainer}>
                <View style={styles.timePickerField}>
                  <Text style={styles.timeLabel}>Start Time</Text>
                  <TouchableOpacity
                    style={styles.timeSelectBtn}
                    onPress={() => setStartTimeVisible(true)}
                  >
                    <Clock size={16} color={COLORS.primary} />
                    <Text style={styles.timeSelectBtnText}>
                      {startTime || "Click Here"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.timePickerField}>
                  <Text style={styles.timeLabel}>End Time</Text>
                  <TouchableOpacity
                    style={styles.timeSelectBtn}
                    onPress={() => setEndTimeVisible(true)}
                  >
                    <Clock size={16} color={COLORS.primary} />
                    <Text style={styles.timeSelectBtnText}>
                      {endTime || "Click Here"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.schedulePreview}>
                <Text style={styles.scheduleTitle}>
                  Existing Bookings for {selectedDate}:
                </Text>
                {existingReservations.length > 0 ? (
                  existingReservations.map((res: any) => (
                    <View key={res._id} style={styles.scheduleItem}>
                      <Clock size={14} color={COLORS.textMuted} />
                      <Text style={styles.scheduleTime}>
                        {new Date(res.startTime).toLocaleTimeString("en-GB", {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: false,
                        })}{" "}
                        -
                        {new Date(res.endTime).toLocaleTimeString("en-GB", {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: false,
                        })}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noBookingsText}>
                    No bookings yet. Slot is fully available!
                  </Text>
                )}
              </View>
            </View>
          ) : null}
        </View>

        {/* Student Info */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <User size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Student Information</Text>
          </View>
          <View style={{flexDirection: "row", marginBottom: 16}}>
            <TouchableOpacity 
              style={{flex: 1, padding: 10, borderWidth: 1, borderColor: studentInfo.labSessionType === 'Chemistry' ? COLORS.primary : COLORS.border, borderRadius: 8, marginRight: 8, backgroundColor: studentInfo.labSessionType === 'Chemistry' ? COLORS.primary + '10' : 'transparent'}}
              onPress={() => setStudentInfo({...studentInfo, labSessionType: 'Chemistry'})}
            >
              <Text style={{textAlign: 'center', color: studentInfo.labSessionType === 'Chemistry' ? COLORS.primary : COLORS.textMuted, fontWeight: 'bold'}}>Chemistry Lab</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={{flex: 1, padding: 10, borderWidth: 1, borderColor: studentInfo.labSessionType === 'Physics' ? COLORS.primary : COLORS.border, borderRadius: 8, backgroundColor: studentInfo.labSessionType === 'Physics' ? COLORS.primary + '10' : 'transparent'}}
              onPress={() => setStudentInfo({...studentInfo, labSessionType: 'Physics'})}
            >
              <Text style={{textAlign: 'center', color: studentInfo.labSessionType === 'Physics' ? COLORS.primary : COLORS.textMuted, fontWeight: 'bold'}}>Physics Lab</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            label="Full Name"
            value={studentInfo.name}
            onChangeText={(text) =>
              setStudentInfo({ ...studentInfo, name: text })
            }
            mode="outlined"
            style={styles.input}
            outlineColor={showErrors && errors.name ? "#e11d48" : COLORS.border}
            activeOutlineColor={COLORS.primary}
          />
          <TextInput
            label="Student ID"
            value={studentInfo.studentId}
            onChangeText={(text) =>
              setStudentInfo({ ...studentInfo, studentId: text })
            }
            mode="outlined"
            style={styles.input}
            outlineColor={
              showErrors && errors.studentId ? "#e11d48" : COLORS.border
            }
            activeOutlineColor={COLORS.primary}
          />
          <TextInput
            label="Email Address (@g.msuiit.edu.ph)"
            value={studentInfo.email}
            onChangeText={(text) =>
              setStudentInfo({ ...studentInfo, email: text })
            }
            mode="outlined"
            style={styles.input}
            outlineColor={
              showErrors && errors.email ? "#e11d48" : COLORS.border
            }
            activeOutlineColor={COLORS.primary}
            keyboardType="email-address"
          />
          <View style={styles.row}>
            <TextInput
              label="Section"
              value={studentInfo.section}
              onChangeText={(text) =>
                setStudentInfo({ ...studentInfo, section: text })
              }
              mode="outlined"
              style={[styles.input, { flex: 1, marginRight: 8 }]}
              outlineColor={
                showErrors && errors.section ? "#e11d48" : COLORS.border
              }
              activeOutlineColor={COLORS.primary}
            />
            <TextInput
              label="Year Level"
              value={studentInfo.yearLevel}
              onChangeText={(text) =>
                setStudentInfo({ ...studentInfo, yearLevel: text })
              }
              mode="outlined"
              style={[styles.input, { flex: 1 }]}
              outlineColor={
                showErrors && errors.yearLevel ? "#e11d48" : COLORS.border
              }
              activeOutlineColor={COLORS.primary}
            />
          </View>
          <TextInput
            label="Purpose"
            value={studentInfo.purpose}
            onChangeText={(text) =>
              setStudentInfo({ ...studentInfo, purpose: text })
            }
            mode="outlined"
            multiline
            numberOfLines={3}
            style={[styles.input, { height: 80 }]}
            outlineColor={COLORS.border}
            activeOutlineColor={COLORS.primary}
          />
          {showErrors &&
            (errors.name ||
              errors.studentId ||
              errors.email ||
              errors.section ||
              errors.yearLevel) && (
              <View>
                {(errors.name ||
                  errors.studentId ||
                  errors.section ||
                  errors.yearLevel) && (
                  <Text style={styles.errorText}>
                    Please fill all student information fields
                  </Text>
                )}
                {errors.email && (
                  <Text style={styles.errorText}>Use your my.iit account</Text>
                )}
              </View>
            )}
        </View>

        {/*  Item Selection */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Package size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Select Equipment</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.itemSelector,
              showErrors &&
                errors.items &&
                !noEquipment && { borderColor: "#e11d48" },
              noEquipment && { opacity: 0.6 },
            ]}
            onPress={showDialog}
            disabled={noEquipment}
          >
            <Text
              style={
                selectedItems.length > 0
                  ? styles.selectedText
                  : styles.placeholderText
              }
            >
              {noEquipment
                ? "[N/A] No Equipment"
                : selectedItems.length > 0
                  ? `${selectedItems.length} items selected`
                  : "Tap to select items"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.naOption} onPress={toggleNoEquipment}>
            <Checkbox
              status={noEquipment ? "checked" : "unchecked"}
              onPress={toggleNoEquipment}
              color={COLORS.primary}
            />
            <Text style={styles.naOptionText}>
              [N/A] Lab use only (No equipment needed)
            </Text>
          </TouchableOpacity>

          {showErrors && errors.items && (
            <Text style={styles.errorText}>
              Please select equipment or [N/A]
            </Text>
          )}

          {!noEquipment &&
            selectedItems.map((i) => (
              <View key={i.item} style={styles.selectedItemTag}>
                <Text style={styles.tagText}>
                  {i.name} ({i.quantity}{" "}
                  {i.unit && i.unit !== "pcs" ? i.unit : ""})
                </Text>
              </View>
            ))}
        </View>

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          style={styles.submitBtn}
          contentStyle={styles.submitBtnContent}
        >
          Submit Reservation Request
        </Button>
      </ScrollView>

      <Portal>
        <Dialog visible={visible} onDismiss={hideDialog} style={styles.dialog}>
          <Dialog.Title>Available Equipment</Dialog.Title>
          <Dialog.ScrollArea style={{ height: 300 }}>
            <ScrollView>
              {fetchingItems ? (
                <View style={{ padding: 40, alignItems: "center" }}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text
                    style={{
                      marginTop: 10,
                      color: COLORS.textMuted,
                      fontSize: 14,
                    }}
                  >
                    Fetching equipment...
                  </Text>
                </View>
              ) : fetchError ? (
                <View style={{ padding: 40, alignItems: "center" }}>
                  <Package size={32} color={COLORS.textMuted} />
                  <Text
                    style={{
                      marginTop: 10,
                      color: COLORS.primary,
                      fontSize: 14,
                      textAlign: "center",
                    }}
                  >
                    Failed to load equipment.
                  </Text>
                  <Button
                    mode="outlined"
                    onPress={handleRetry}
                    style={{ marginTop: 12 }}
                    textColor={COLORS.primary}
                  >
                    Retry
                  </Button>
                </View>
              ) : items.length === 0 ? (
                <View style={{ padding: 40, alignItems: "center" }}>
                  <Text style={{ color: COLORS.textMuted }}>
                    No equipment found
                  </Text>
                </View>
              ) : (
                items.map((item) => {
                  const selected = selectedItems.find(
                    (i) => i.item === item._id,
                  );
                  const currentAvailable = getAvailableStock(item);
                  return (
                    <View key={item._id} style={styles.dialogItemRow}>
                      <View style={{ flex: 1 }}>
                        <List.Item
                          title={item.name}
                          description={`${item.category} • ${currentAvailable > 0 ? "Available" : "Not Available"}`}
                          left={() => (
                            <Checkbox
                              status={selected ? "checked" : "unchecked"}
                              onPress={() => toggleItem(item)}
                              color={COLORS.primary}
                              disabled={currentAvailable === 0 && !selected}
                            />
                          )}
                          onPress={() => {
                            if (currentAvailable > 0 || selected)
                              toggleItem(item);
                          }}
                        />
                      </View>
                      {selected && (
                        <View style={styles.quantityContainer}>
                          <TouchableOpacity
                            onPress={() => updateQuantity(item._id, -1)}
                            style={styles.qtyBtn}
                          >
                            <Text style={styles.qtyBtnText}>-</Text>
                          </TouchableOpacity>
                          <Text style={styles.qtyValue}>
                            {selected.quantity}
                          </Text>
                          <TouchableOpacity
                            onPress={() => updateQuantity(item._id, 1)}
                            style={styles.qtyBtn}
                          >
                            <Text style={styles.qtyBtnText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={hideDialog} textColor={COLORS.primary}>
              Done
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={startTimeVisible}
          onDismiss={() => setStartTimeVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Select Start Time</Dialog.Title>
          <Dialog.ScrollArea style={{ height: 300 }}>
            <ScrollView>
              {timeSlots.map((slot) => (
                <List.Item
                  key={`start-${slot}`}
                  title={slot}
                  onPress={() => {
                    setStartTime(slot);
                    setStartTimeVisible(false);
                  }}
                  right={(props) =>
                    startTime === slot ? (
                      <List.Icon
                        {...props}
                        icon="check"
                        color={COLORS.primary}
                      />
                    ) : null
                  }
                />
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
        </Dialog>

        <Dialog
          visible={endTimeVisible}
          onDismiss={() => setEndTimeVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Select End Time</Dialog.Title>
          <Dialog.ScrollArea style={{ height: 300 }}>
            <ScrollView>
              {timeSlots.map((slot) => (
                <List.Item
                  key={`end-${slot}`}
                  title={slot}
                  onPress={() => {
                    setEndTime(slot);
                    setEndTimeVisible(false);
                  }}
                  right={(props) =>
                    endTime === slot ? (
                      <List.Icon
                        {...props}
                        icon="check"
                        color={COLORS.primary}
                      />
                    ) : null
                  }
                />
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.secondary,
    marginBottom: 24,
    marginTop: 20,
  },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.secondary,
    marginLeft: 8,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  row: {
    flexDirection: "row",
  },
  itemSelector: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 14,
    backgroundColor: "#fafafa",
  },
  placeholderText: {
    color: COLORS.textMuted,
  },
  selectedText: {
    color: COLORS.secondary,
    fontWeight: "600",
  },
  submitBtn: {
    marginTop: 10,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    elevation: 4,
  },
  submitBtnContent: {
    paddingVertical: 8,
  },
  dialog: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
  },
  selectedItemTag: {
    backgroundColor: "#fdeced",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  tagText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },
  schedulePreview: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  scheduleTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 8,
  },
  scheduleItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  scheduleTime: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginLeft: 6,
  },
  noBookingsText: {
    fontSize: 13,
    color: COLORS.success,
    fontStyle: "italic",
  },
  timeSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  timeInputRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  timeField: {
    flex: 1,
    marginHorizontal: 4,
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  timeInput: {
    height: 40,
    backgroundColor: COLORS.white,
  },
  timeSectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 12,
  },
  slotsScroll: {
    flexDirection: "row",
    marginTop: 4,
  },
  slotBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
    backgroundColor: COLORS.white,
  },
  slotBtnSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  slotText: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: "600",
  },
  slotTextSelected: {
    color: COLORS.white,
  },
  dialogItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 4,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    elevation: 1,
  },
  qtyBtnText: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  qtyValue: {
    marginHorizontal: 12,
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.secondary,
  },
  timePickerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  timePickerField: {
    flex: 1,
    marginHorizontal: 4,
  },
  errorText: {
    color: "#e11d48",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    marginLeft: 4,
  },
  naOption: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  naOptionText: {
    fontSize: 14,
    color: COLORS.secondary,
    fontWeight: "500",
  },
  timeSelectBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#fafafa",
    marginTop: 4,
  },
  timeSelectBtnText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.secondary,
    fontWeight: "500",
  },
});
