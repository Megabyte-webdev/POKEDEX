import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const Details = () => {
  const params = useLocalSearchParams();
  const router = useRouter();
  const pokemonName = params.name as String;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const getPokemon = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${pokemonName?.toLowerCase()}`,
      );
      const json = await res.json();
      setData(json);
    } catch (error) {
      console.log("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pokemonName) getPokemon();
  }, [pokemonName]);

  return (
    <View style={styles.container}>
      {/* DRAG HANDLE & FIXED HEADER */}
      <View style={styles.headerContainer}>
        <View style={styles.grabber} />
        <View style={styles.headerContent}>
          <Text style={styles.title}>
            {pokemonName?.toUpperCase() || "DETAILS"}
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.closeBtn}
          >
            <Text style={styles.closeText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="red" style={{ marginTop: 50 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* POKEMON IMAGE */}
          <View style={styles.imageContainer}>
            <Image
              source={{
                uri: data?.sprites?.other?.["official-artwork"]?.front_default,
              }}
              style={styles.pokemonImg}
            />
          </View>

          {/* TYPES */}
          <View style={styles.row}>
            {data?.types?.map((t: any, i: any) => (
              <View key={i} style={styles.typeBadge}>
                <Text style={styles.typeText}>{t.type.name}</Text>
              </View>
            ))}
          </View>

          {/* STATS CARD */}
          <View style={styles.statsCard}>
            <Text style={styles.sectionTitle}>Base Stats</Text>
            {data?.stats?.map((s: any, i: any) => (
              <View key={i} style={styles.statRow}>
                <Text style={styles.statName}>
                  {s.stat.name.replace("-", " ")}
                </Text>
                <Text style={styles.statValue}>{s.base_stat}</Text>
              </View>
            ))}
          </View>

          {/* INFO BOX */}
          <View style={styles.infoBox}>
            <Text>Weight: {data?.weight / 10} kg</Text>
            <Text>Height: {data?.height / 10} m</Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default Details;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  headerContainer: {
    width: "100%",
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  grabber: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 5,
    marginBottom: 10,
  },
  headerContent: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: { fontSize: 18, fontWeight: "bold", color: "#333" },
  closeBtn: { position: "absolute", right: 20 },
  closeText: { color: "#007AFF", fontWeight: "600" },
  scrollContent: { padding: 20, alignItems: "center" },
  imageContainer: {
    backgroundColor: "#f2f2f2",
    borderRadius: 100,
    padding: 20,
    marginBottom: 20,
  },
  pokemonImg: { width: 200, height: 200 },
  row: { flexDirection: "row", gap: 10, marginBottom: 20 },
  typeBadge: {
    backgroundColor: "#444",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
  },
  typeText: { color: "white", textTransform: "capitalize" },
  statsCard: {
    width: "100%",
    backgroundColor: "#f9f9f9",
    borderRadius: 15,
    padding: 15,
  },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 10 },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  statName: { textTransform: "capitalize", color: "#666" },
  statValue: { fontWeight: "bold" },
  infoBox: { marginTop: 20, alignItems: "center", gap: 5 },
});
