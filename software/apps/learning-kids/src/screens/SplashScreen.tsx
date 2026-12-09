import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, Animated, Easing, useWindowDimensions } from 'react-native';
import { colors } from '../theme/tokens';
import { images } from '../theme/assets';

type Props = { onDone: () => void };

export default function SplashScreen({ onDone }: Props) {
  const { width: screenW } = useWindowDimensions();
  const STRIP_W = Math.max(screenW, 420);
  const progress = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const scrollX = useRef(new Animated.Value(0)).current;
  const cloudX = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const [pct, setPct] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const id = progress.addListener(({ value }) => setPct(Math.round(value * 100)));

    Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: -10, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    bobLoop.start();

    const makeScroll = (val: Animated.Value, distance: number, duration: number) => {
      val.setValue(0);
      return Animated.loop(Animated.timing(val, { toValue: -distance, duration, easing: Easing.linear, useNativeDriver: true }));
    };
    const groundLoop = makeScroll(scrollX, STRIP_W, 7000);
    const cloudLoop = makeScroll(cloudX, STRIP_W, 14000);
    groundLoop.start();
    cloudLoop.start();

    const load = Animated.timing(progress, { toValue: 1, duration: 3400, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    load.start(({ finished }) => {
      if (finished) doneRef.current();
    });

    return () => {
      progress.removeListener(id);
      bobLoop.stop();
      groundLoop.stop();
      cloudLoop.stop();
      load.stop();
    };
  }, [STRIP_W, bob, cloudX, fade, progress, scrollX]);

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.root}>
      <View style={styles.sky} />

      <Animated.View style={[styles.cloudRow, { width: STRIP_W * 2, transform: [{ translateX: cloudX }] }]}>
        {[0, 1].map((copy) => (
          <View key={copy} style={[styles.cloudStrip, { width: STRIP_W }]}>
            <Image source={images.nube} style={[styles.cloud, { left: 10, top: 20, width: 120, height: 70 }]} />
            <Image source={images.nube} style={[styles.cloud, { left: STRIP_W * 0.4, top: 60, width: 90, height: 52, opacity: 0.8 }]} />
            <Image source={images.nube} style={[styles.cloud, { left: STRIP_W * 0.72, top: 10, width: 110, height: 64 }]} />
            <Image source={images.estrella} style={[styles.deco, { left: STRIP_W * 0.3, top: 10, width: 26, height: 26 }]} />
            <Image source={images.estrellaPeq} style={[styles.deco, { left: STRIP_W * 0.65, top: 90, width: 18, height: 18 }]} />
            <Image source={images.arcoiris} style={[styles.deco, { left: STRIP_W * 0.12, top: 90, width: 90, height: 50, opacity: 0.7 }]} />
          </View>
        ))}
      </Animated.View>

      <Animated.View style={[styles.center, { opacity: fade }]}>
        <Image source={images.logo} style={styles.logo} />
        <Animated.View style={{ transform: [{ translateY: bob }] }}>
          <Image source={images.louzSaludando} style={styles.louz} />
        </Animated.View>
        <Text style={styles.tagline}>¡Aprende, juega y descubre!</Text>
      </Animated.View>

      <View style={styles.groundWrap}>
        <Animated.View style={[styles.groundRow, { width: STRIP_W * 2, transform: [{ translateX: scrollX }] }]}>
          {[0, 1].map((copy) => (
            <View key={copy} style={[styles.groundStrip, { width: STRIP_W }]}>
              <View style={styles.hill} />
              <View style={[styles.hill, styles.hill2]} />
              <Image source={images.arbol} style={[styles.deco, { left: 20, bottom: 70, width: 70, height: 90 }]} />
              <Image source={images.flor} style={[styles.deco, { left: STRIP_W * 0.28, bottom: 60, width: 26, height: 26 }]} />
              <Image source={images.flor} style={[styles.deco, { left: STRIP_W * 0.48, bottom: 55, width: 22, height: 22 }]} />
              <Image source={images.libros} style={[styles.deco, { left: STRIP_W * 0.62, bottom: 68, width: 60, height: 46 }]} />
              <Image source={images.bloques} style={[styles.deco, { left: STRIP_W * 0.78, bottom: 65, width: 50, height: 40 }]} />
            </View>
          ))}
        </Animated.View>
        <View style={styles.path} />
      </View>

      <View style={styles.loadingBox}>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width }]} />
        </View>
        <Text style={styles.loadingText}>Cargando contenido… {pct}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#CFE9FF', overflow: 'hidden' },
  sky: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#DCEEFF' },
  cloudRow: { position: 'absolute', top: 30, left: 0, height: 160, flexDirection: 'row' },
  cloudStrip: { height: 160 },
  cloud: { position: 'absolute', resizeMode: 'contain', opacity: 0.95 },
  deco: { position: 'absolute', resizeMode: 'contain' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 130 },
  logo: { width: 280, height: 120, resizeMode: 'contain' },
  louz: { width: 260, height: 260, resizeMode: 'contain', marginVertical: 6 },
  tagline: { fontSize: 24, fontWeight: '800', color: colors.primary, textAlign: 'center', marginTop: 4 },
  groundWrap: { position: 'absolute', left: 0, right: 0, bottom: 90, height: 170, overflow: 'hidden' },
  groundRow: { height: 170, flexDirection: 'row' },
  groundStrip: { height: 170 },
  hill: { position: 'absolute', left: -20, right: 0, bottom: 0, height: 95, backgroundColor: '#8ED56A', borderTopLeftRadius: 220, borderTopRightRadius: 220 },
  hill2: { left: 120, bottom: -10, height: 85, backgroundColor: '#74C85A', borderTopLeftRadius: 180, borderTopRightRadius: 180 },
  path: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 18, backgroundColor: '#D8C79A' },
  loadingBox: { position: 'absolute', left: 24, right: 24, bottom: 28, alignItems: 'center' },
  track: { width: '100%', maxWidth: 360, height: 14, backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 999, overflow: 'hidden', borderWidth: 1, borderColor: '#C9DBF2' },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 999 },
  loadingText: { marginTop: 10, color: '#3A5A86', fontWeight: '800', fontSize: 14 },
});
