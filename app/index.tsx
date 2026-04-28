import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "./styles/color";
import { globals } from "./styles/global";
import { Pokemon } from "./types/type";

const CACHE_KEY = "@pokemon_list_cache";

export default function Index() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(
    "https://pokeapi.co/api/v2/pokemon/?limit=10",
  );
  const [loading, setLoading] = useState(false);

  // 1. Load data from disk on startup
  useEffect(() => {
    const loadCachedData = async () => {
      try {
        const cachedData = await AsyncStorage.getItem(CACHE_KEY);
        if (cachedData !== null) {
          setPokemons(JSON.parse(cachedData));
          // Note: We still fetch fresh data below to ensure the list is up to date
        }
      } catch (e) {
        console.error("Failed to load cache", e);
      }
    };

    loadCachedData();
    fetchPokemons();
  }, []);

  // 2. Save data to disk whenever the list changes
  useEffect(() => {
    const saveToCache = async () => {
      if (pokemons.length > 0) {
        try {
          await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(pokemons));
        } catch (e) {
          console.error("Failed to save cache", e);
        }
      }
    };
    saveToCache();
  }, [pokemons]);

  const fetchPokemons = async () => {
    if (loading || !nextUrl) return;
    setLoading(true);
    try {
      const res = await fetch(nextUrl);
      const data = await res.json();
      setNextUrl(data.next);

      const detailPokemons = await Promise.all(
        data.results.map(async (pokemon: any) => {
          const res = await fetch(pokemon.url);
          const details = await res.json();
          return {
            name: pokemon.name,
            image: details.sprites.front_default,
            imageBack: details.sprites.back_default,
            types: details.types,
          };
        }),
      );

      setPokemons((prev) => [...prev, ...detailPokemons]);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const isCloseToBottom = ({
    layoutMeasurement,
    contentOffset,
    contentSize,
  }: NativeScrollEvent) => {
    const threshold = 1000;
    return (
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - threshold
    );
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={globals.container}
      onScroll={({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (isCloseToBottom(nativeEvent)) {
          fetchPokemons();
        }
      }}
      scrollEventThrottle={16}
    >
      {pokemons?.map((p: Pokemon, index: number) => (
        <Link
          key={`${p.name}-${index}`}
          href={{ pathname: "/details", params: { name: p.name } }}
        >
          <View
            style={{
              //@ts-ignore
              backgroundColor: (Colors[p.types[0].type.name] || "#eee") + "50",
              padding: 20,
              borderRadius: 20,
              marginBottom: 16,
            }}
          >
            <Text style={styles.name}>{p.name}</Text>
            <Text style={styles.type}>{p.types[0].type.name}</Text>
            <View style={{ flexDirection: "row" }}>
              <Image
                source={{ uri: p.image }}
                style={{ width: 150, height: 150 }}
              />
              <Image
                source={{ uri: p.imageBack }}
                style={{ width: 150, height: 150 }}
              />
            </View>
          </View>
        </Link>
      ))}

      {loading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#FF0000" />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  name: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "capitalize",
  },
  type: {
    fontSize: 20,
    fontWeight: "bold",
    color: "gray",
    textAlign: "center",
    textTransform: "capitalize",
  },
  loaderContainer: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
