import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Linking,
  Platform,
  StyleSheet,
  Dimensions,
  TextInput,
  Switch,
  Animated,
  Alert,
  Share,
  Vibration,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

// 🔽 Import local images
import ramanImage from './assets/jane.jpeg';
import janakiImage from './assets/alice.jpeg';
import karunkaranImage from './assets/bob.jpeg';
import lalithabaiImage from './assets/jane.jpeg';
import vivekanandhanImage from './assets/emma.jpeg';
import rainaImage from './assets/john.jpeg';
import sidharthImage from './assets/alice.jpeg';
import suryaImage from './assets/emma.jpeg';
// Add more as needed (e.g., bindhu.jpg, bheena.jpg, etc.)

// 🔽 Icons
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Feather from '@expo/vector-icons/Feather';

// 🔽 Types
type FamilyMember = {
  id: string;
  name: string;
  image: any;
  age?: string;
  occupation?: string;
  address?: string;
  phone?: string;
  email?: string;
  birthday?: string;
  hobbies?: string[];
  status?: 'Deceased';
  spouseObj?: FamilyMember;
  children?: FamilyMember[];
};

// 🔽 Flatten tree for search
const flattenTree = (node: FamilyMember): FamilyMember[] => {
  const result: FamilyMember[] = [node];
  if (node.children) {
    node.children.forEach((child) => {
      result.push(...flattenTree(child));
    });
  }
  if (node.spouseObj) {
    result.push(node.spouseObj);
  }
  return result;
};

const { width } = Dimensions.get('window');

export default function App() {
  // 🔥 Stack-based navigation (this is the fix)
  const [memberStack, setMemberStack] = useState<FamilyMember[]>([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [selectedImageName, setSelectedImageName] = useState<string>('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [greetingMessage, setGreetingMessage] = useState('');

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const imageScaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const hour = new Date().getHours();
    let greeting = '';
    if (hour < 12) greeting = 'Good Morning!';
    else if (hour < 17) greeting = 'Good Afternoon!';
    else if (hour < 21) greeting = 'Good Evening!';
    else greeting = 'Good Night!';
    setGreetingMessage(greeting);

    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (Platform.OS !== 'web') Vibration.vibrate(50);
  };

  const toggleFavorite = (memberId: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(memberId)) {
      newFavorites.delete(memberId);
    } else {
      newFavorites.add(memberId);
      if (Platform.OS !== 'web') Vibration.vibrate(100);
    }
    setFavorites(newFavorites);
  };

  const openImageModal = (imageUri: any, name: string) => {
    setSelectedImage(imageUri);
    setSelectedImageName(name);
    setShowImageModal(true);
    Animated.spring(imageScaleAnim, {
      toValue: 1.1,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const closeImageModal = () => {
    Animated.spring(imageScaleAnim, {
      toValue: 1,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start(() => {
      setShowImageModal(false);
      setSelectedImage(null);
      setSelectedImageName('');
    });
  };

  const shareProfile = async (member: FamilyMember) => {
    try {
      await Share.share({
        message: `Check out ${member.name}'s profile!\n\n${
          member.status ? `Status: ${member.status}\n` : ''
        }${member.age ? `Age: ${member.age}\n` : ''}${
          member.occupation ? `Occupation: ${member.occupation}\n` : ''
        }${member.phone ? `Phone: ${member.phone}\n` : ''}${
          member.email ? `Email: ${member.email}\n` : ''
        }${member.address ? `Address: ${member.address}` : ''}`,
        title: `${member.name}'s Profile`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const showMemberStats = () => {
    const allMembers = familyTrees.flatMap((tree) => flattenTree(tree));
    const total = allMembers.length;
    const living = allMembers.filter((m) => m.status !== 'Deceased').length;
    const avgAge = allMembers
      .filter((m) => m.age)
      .reduce((sum, m) => sum + parseInt(m.age || '0'), 0);
    const uniqueAges = allMembers.filter((m) => m.age).length;
    const avg = uniqueAges > 0 ? Math.round(avgAge / uniqueAges) : 0;
    Alert.alert(
      'Family Statistics',
      `Total Members: ${total}\nLiving: ${living}\nDeceased: ${total - living}\nAverage Age: ${avg} years\nFavorites: ${favorites.size}`,
      [{ text: 'Got it', style: 'default' }]
    );
  };

  const makeCall = (phone?: string) => {
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    const url = `tel:${cleanPhone}`;
    Linking.canOpenURL(url).then((supported) => {
      if (supported) Linking.openURL(url);
      else Alert.alert('Error', 'Phone calls not supported');
    });
  };

  const sendSMS = (phone?: string) => {
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    const url = `sms:${cleanPhone}`;
    Linking.canOpenURL(url).then((supported) => {
      if (supported) Linking.openURL(url);
      else Alert.alert('Error', 'SMS not supported');
    });
  };

  const sendEmail = (email?: string) => {
    if (!email) return;
    const url = `mailto:${email}`;
    Linking.openURL(url);
  };

  const downloadPhoto = async (photo: any, name: string) => {
    if (Platform.OS === 'web') {
      Alert.alert('Info', 'Download not available on web');
      return;
    }
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Need permission to save photos');
      return;
    }
    const uri = Image.resolveAssetSource(photo).uri;
    const filename = `${name.replace(/\s+/g, '_')}_family.jpg`;
    const dest = `${FileSystem.documentDirectory}${filename}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    await MediaLibrary.saveToLibraryAsync(dest);
    Alert.alert('Success', 'Photo saved to gallery!');
  };

  const sharePhoto = async (photo: any, name: string) => {
    if (Platform.OS === 'web') {
      Alert.alert('Info', 'Sharing not available on web');
      return;
    }
    const uri = Image.resolveAssetSource(photo).uri;
    await Sharing.shareAsync(uri, {
      dialogTitle: `Share ${name}'s photo`,
    });
  };

  const openInMaps = (address?: string) => {
    if (!address) return;
    const cleanAddress = address.trim().replace(/\s+/g, ' ');
    const query = encodeURIComponent(cleanAddress);
    const url = Platform.select({
      ios: `http://maps.apple.com/?q=${query}`,
      android: `https://www.google.com/maps/search/?api=1&query=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${query}`,
    });
    if (url) {
      Linking.openURL(url).catch(() => {
        Alert.alert('Error', 'Could not open maps. Please install Google Maps or Apple Maps.');
      });
    }
  };

  const getThemedStyles = () => ({
    container: {
      ...styles.container,
      backgroundColor: isDarkMode ? '#111827' : '#f3f4f6',
    },
    header: {
      ...styles.header,
      backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
    },
    headerTitle: {
      ...styles.headerTitle,
      color: isDarkMode ? '#f9fafb' : '#111827',
    },
    headerSubtitle: {
      ...styles.headerSubtitle,
      color: isDarkMode ? '#d1d5db' : '#6b7280',
    },
    greetingText: {
      ...styles.greetingText,
      color: isDarkMode ? '#fbbf24' : '#059669',
    },
    searchInput: {
      ...styles.searchInput,
      backgroundColor: isDarkMode ? '#374151' : '#f9fafb',
      color: isDarkMode ? '#f9fafb' : '#111827',
      borderColor: isDarkMode ? '#4b5563' : '#d1d5db',
    },
    card: {
      ...styles.card,
      backgroundColor: isDarkMode ? '#374151' : '#ffffff',
      borderColor: isDarkMode ? '#4b5563' : '#e5e7eb',
    },
    memberName: {
      ...styles.memberName,
      color: isDarkMode ? '#f9fafb' : '#111827',
    },
    memberAge: {
      ...styles.memberAge,
      color: isDarkMode ? '#9ca3af' : '#6b7280',
    },
    memberOccupation: {
      ...styles.memberOccupation,
      color: isDarkMode ? '#9ca3af' : '#6b7280',
    },
    memberAddress: {
      ...styles.memberAddress,
      color: isDarkMode ? '#9ca3af' : '#6b7280',
    },
    modalContainer: {
      ...styles.modalContainer,
      backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
    },
    modalTitle: {
      ...styles.modalTitle,
      color: isDarkMode ? '#f9fafb' : '#111827',
    },
    detailCard: {
      ...styles.detailCard,
      backgroundColor: isDarkMode ? '#4b5563' : '#f9fafb',
    },
    detailLabel: {
      ...styles.detailLabel,
      color: isDarkMode ? '#d1d5db' : '#6b7280',
    },
    detailValue: {
      ...styles.detailValue,
      color: isDarkMode ? '#f9fafb' : '#111827',
    },
    imageModalBackground: {
      ...styles.imageModalBackground,
      backgroundColor: '#000000',
    },
    imageModalHeader: {
      ...styles.imageModalHeader,
      backgroundColor: 'rgba(0,0,0,0.8)',
    },
    imageModalName: {
      ...styles.imageModalName,
      color: '#ffffff',
    },
  });

  const themedStyles = getThemedStyles();

  // 🔽 Complete Family Tree: K. Raman & Janaki (All 7 Children + Spouses + Descendants)
  const familyTrees: FamilyMember[] = [
    {
      id: '1',
      name: 'K. Raman',
      image: ramanImage,
      address: 'Thekkeykara, Idaykiddam, Thiruvananthapuram',
      spouseObj: {
        id: '1s',
        name: 'Janaki',
        image: janakiImage,
        address: 'Thekkeykara, Idaykiddam, Thiruvananthapuram',
      },
      children: [
        // Child 1: Dr. Karunkaran K.R
        {
          id: '2',
          name: 'Dr. Karunkaran K.R',
          image: karunkaranImage,
          occupation: 'Retired Principal, Samscritha College',
          status: 'Deceased',
          spouseObj: {
            id: '2s',
            name: 'N. Lalithabai',
            image: lalithabaiImage,
            address: 'Thiruvananthapuram',
          },
          children: [
            {
              id: '3',
              name: 'Dr. Vivekanandhan K.L',
              image: vivekanandhanImage,
              occupation: 'Surgeon',
              address: 'Surya K.R.A. 409, Koyikal Lane, Kannamoola, Medical College, Thiruvananthapuram - 695011',
              phone: '9447019722, 9446057311',
              spouseObj: {
                id: '3s',
                name: 'Raina Vivekanandhan',
                image: rainaImage,
                address: 'Kochi',
                phone: '9447019723',
              },
              children: [
                { id: '4', name: 'Sidharth V. Anandh', image: sidharthImage, phone: '09538231121' },
                { id: '5', name: 'Surya V. Anandh', image: suryaImage, phone: '9497677957' },
              ],
            },
            {
              id: '6',
              name: 'Dr. Sharadadevi K.L',
              image: sidharthImage,
              phone: '9495244981, 9447471735',
              spouseObj: {
                id: '6s',
                name: 'Dr. Jagathsingh',
                image: suryaImage,
                phone: '9495244982',
                address: 'Thiruvananthapuram',
              },
              children: [
                { id: '7', name: 'Prabhath J.S', image: karunkaranImage, phone: '9677691398' },
              ],
            },
          ],
        },
        // Child 2: Dr. Balakrishnan
        {
          id: '8',
          name: 'Dr. Balakrishnan',
          image: karunkaranImage,
          status: 'Deceased',
          address: 'Valiyaveedu, TC 30/771, Petta, Thiruvananthapuram',
          phone: '9446700728',
          spouseObj: {
            id: '8s',
            name: 'Brahmadhatha Devi',
            image: lalithabaiImage,
            status: 'Deceased',
          },
          children: [
            {
              id: '9',
              name: 'Bindhu B',
              image: sidharthImage,
              address: '28 Main, 8 Cross, H.S.R Layout, Bangalore',
              spouseObj: {
                id: '9s',
                name: 'Jayaragan',
                image: suryaImage,
                phone: '9876543210',
              },
              children: [
                { id: '10', name: 'Gayatri', image: karunkaranImage },
              ],
            },
            {
              id: '11',
              name: 'Bheena B',
              image: vivekanandhanImage,
              phone: '8547470234, 93850212',
              spouseObj: {
                id: '11s',
                name: 'Saju Sreekumar',
                image: rainaImage,
                phone: '9876543211',
              },
              children: [
                { id: '12', name: 'Anandhu', image: sidharthImage },
              ],
            },
          ],
        },
        // Child 3: R. Narayanan
        {
          id: '13',
          name: 'R. Narayanan',
          image: karunkaranImage,
          status: 'Deceased',
          address: 'Geethasadhanam, Ezhikonn',
          spouseObj: {
            id: '13s',
            name: 'Chellamma',
            image: lalithabaiImage,
            status: 'Deceased',
          },
          children: [
            { id: '14', name: 'Chandh', image: sidharthImage, status: 'Deceased' },
            {
              id: '15',
              name: 'Geetha Sandhya C.N',
              image: suryaImage,
              address: 'Geethasathanam, Ezhikonn',
              phone: '0474-2484736, 9961309178, 9605396109',
              spouseObj: {
                id: '15s',
                name: 'Rajendrababu',
                image: karunkaranImage,
                address: 'Geethasathanam, Ezhikonn',
              },
              children: [
                { id: '16', name: 'Jayan', image: sidharthImage },
                { id: '17', name: 'Snehnidhi', image: suryaImage },
              ],
            },
            {
              id: '18',
              name: 'Latha Sandhya C.S',
              image: karunkaranImage,
              address: 'Geethasadhnam, Ezhikonn',
              phone: '9567572839',
              spouseObj: {
                id: '18s',
                name: 'Jayarajan K.K',
                image: vivekanandhanImage,
                phone: '9876543212',
              },
              children: [
                { id: '19', name: 'Mahima J.N', image: sidharthImage },
                { id: '20', name: 'Sathpriyan J.L', image: suryaImage },
              ],
            },
          ],
        },
        // Child 4: Prof. Dr. Chandrashekharan
        {
          id: '21',
          name: 'Prof. Dr. Chandrashekharan',
          image: vivekanandhanImage,
          address: 'Rohini, Kallattumukku, Manakadu PO, Thiruvananthapuram',
          phone: '9349180365, 0471-24550444, 3294963',
          spouseObj: {
            id: '21s',
            name: 'Kamalabayi',
            image: lalithabaiImage,
          },
          children: [
            {
              id: '22',
              name: 'Dr. Umeshchandran',
              image: sidharthImage,
              address: 'TC 48/561.1, Rohini',
              spouseObj: {
                id: '22s',
                name: 'Dr. Veena',
                image: suryaImage,
              },
              children: [
                { id: '23', name: 'Parvathi', image: karunkaranImage },
                { id: '24', name: 'Gowri', image: vivekanandhanImage },
              ],
            },
            {
              id: '25',
              name: 'Umathangachi',
              image: suryaImage,
              address: 'USA',
              spouseObj: {
                id: '25s',
                name: 'Baker Bhaskaran',
                image: sidharthImage,
                phone: '9876543213',
              },
              children: [
                { id: '26', name: 'Ishani', image: karunkaranImage },
                { id: '27', name: 'Ivani', image: vivekanandhanImage },
              ],
            },
          ],
        },
        // Child 5: Dr. Sathashivan
        {
          id: '28',
          name: 'Dr. Sathashivan',
          image: karunkaranImage,
          address: 'Sreeram House, Idaykidam',
          phone: '0474-2482015, 9645513281, 8547069715',
          spouseObj: {
            id: '28s',
            name: 'Omanasreeram',
            image: lalithabaiImage,
          },
          children: [
            {
              id: '29',
              name: 'Manjusha Sreeram',
              image: sidharthImage,
              address: 'USA',
              spouseObj: {
                id: '29s',
                name: 'Deji Manalel',
                image: suryaImage,
                phone: '9876543214',
              },
              children: [
                { id: '30', name: 'Jerin Manalel', image: karunkaranImage },
                { id: '31', name: 'Jiya Manalel', image: vivekanandhanImage },
                { id: '32', name: 'Jeenu Manalel', image: sidharthImage },
                { id: '33', name: 'Jeshya Manalel', image: suryaImage },
              ],
            },
            {
              id: '34',
              name: 'Renjinasreeram',
              image: suryaImage,
              address: 'USA',
              spouseObj: {
                id: '34s',
                name: 'Ajeesh Punnaykal',
                image: karunkaranImage,
                phone: '9876543215',
              },
              children: [
                { id: '35', name: 'Ishan Punnaykal', image: vivekanandhanImage },
                { id: '36', name: 'Thanishku Punnaykal', image: sidharthImage },
              ],
            },
            {
              id: '37',
              name: 'Anjana Sreeram',
              image: sidharthImage,
              spouseObj: {
                id: '37s',
                name: 'Vishal',
                image: suryaImage,
                phone: '9876543216',
              },
              children: [
                { id: '38', name: 'Thanusree', image: karunkaranImage },
              ],
            },
          ],
        },
        // Child 6: J. Meenakshi
        {
          id: '39',
          name: 'J. Meenakshi',
          image: suryaImage,
          status: 'Deceased',
          address: 'TC 76/1275(2), Pulikoddu Lane, Bhakthasingh Road, Petta, Thiruvananthapuram',
          phone: '0471-2740382',
          spouseObj: {
            id: '39s',
            name: 'Dr. Shargadharan',
            image: karunkaranImage,
            status: 'Deceased',
          },
          children: [
            { id: '40', name: 'Sreekandh', image: lalithabaiImage, status: 'Deceased' },
            {
              id: '41',
              name: 'Sreekala',
              image: vivekanandhanImage,
              spouseObj: {
                id: '41s',
                name: 'Selvan',
                image: sidharthImage,
                phone: '9876543217',
              },
              children: [
                { id: '42', name: 'Adarsh', image: suryaImage },
                { id: '43', name: 'Anandh', image: karunkaranImage },
              ],
            },
          ],
        },
        // Child 7: Prof. R. Purushothaman
        {
          id: '44',
          name: 'Prof. R. Purushothaman',
          image: karunkaranImage,
          address: '2 D, Heerahavayu, Ulloor, Thiruvananthapuram',
          phone: '938774511, 0471-2440259',
          spouseObj: {
            id: '44s',
            name: 'Renuka Purushothaman',
            image: lalithabaiImage,
          },
          children: [
            { id: '45', name: 'Akhilesh Purushothaman', image: sidharthImage },
            {
              id: '46',
              name: 'Aranya Purushothman',
              image: suryaImage,
              spouseObj: {
                id: '46s',
                name: 'Sreejith Chalil',
                image: karunkaranImage,
                phone: '9876543218',
              },
              children: [
                { id: '47', name: 'Samarjay Chalil', image: vivekanandhanImage },
              ],
            },
          ],
        },
      ],
    },
  ];

  // 🔽 Search logic
  const allMembers = familyTrees.flatMap((tree) => flattenTree(tree));
  const filteredFamilies = searchQuery
    ? allMembers.filter((member) =>
        member.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : familyTrees;

  const isSearching = searchQuery.length > 0;

  // 🔥 Stack-based navigation
  const showDetailModal = memberStack.length > 0;
  const currentMember = memberStack[memberStack.length - 1];

  const pushMember = (member: FamilyMember) => {
    setMemberStack((prev) => [...prev, member]);
  };

  const popMember = () => {
    setMemberStack((prev) => prev.slice(0, -1));
  };

  return (
    <SafeAreaView style={themedStyles.container}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      {/* Header */}
      <Animated.View
        style={[
          themedStyles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.greetingRow}>
          <Text style={themedStyles.greetingText}>{greetingMessage}</Text>
          <TouchableOpacity onPress={showMemberStats} style={styles.statsButton}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <MaterialIcons
                name="bar-chart"
                size={24}
                color={isDarkMode ? '#fbbf24' : '#059669'}
              />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.headerRow}>
          <Text style={themedStyles.headerTitle}>Family Tree</Text>
          <TouchableOpacity
            onPress={toggleDarkMode}
            style={[
              styles.toggleContainer,
              {
                backgroundColor: isDarkMode ? '#374151' : '#f1f5f9',
              },
            ]}
          >
            <Ionicons
              name={isDarkMode ? 'sunny' : 'moon'}
              size={20}
              color={isDarkMode ? '#fbbf24' : '#374151'}
            />
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              thumbColor={isDarkMode ? '#fbbf24' : '#ffffff'}
              trackColor={{ false: '#d1d5db', true: '#374151' }}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <Text style={themedStyles.headerSubtitle}>
            {filteredFamilies.length} {isSearching ? 'members' : 'families'} • {favorites.size} favorites
          </Text>
          {favorites.size > 0 && (
            <View style={styles.favoritesBadge}>
              <FontAwesome name="heart" size={12} color="#ffffff" />
              <Text style={styles.favoritesText}>{favorites.size}</Text>
            </View>
          )}
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Feather
            name="search"
            size={20}
            color={isDarkMode ? '#9ca3af' : '#6b7280'}
            style={styles.searchIcon}
          />
          <TextInput
            style={themedStyles.searchInput}
            placeholder="Search anyone in the family..."
            placeholderTextColor={isDarkMode ? '#9ca3af' : '#6b7280'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
            >
              <Text style={{ fontSize: 20, color: isDarkMode ? '#9ca3af' : '#6b7280' }}>
                ×
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Family List */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredFamilies.length > 0 ? (
          filteredFamilies.map((member) => (
            <TouchableOpacity
              key={member.id}
              style={[
                themedStyles.card,
                favorites.has(member.id) && styles.favoriteCard,
              ]}
              onPress={() => pushMember(member)}
              activeOpacity={0.7}
            >
              <View style={styles.cardContent}>
                <TouchableOpacity
                  onPress={() => openImageModal(member.image, member.name)}
                >
                  <Image
                    source={member.image}
                    style={[styles.cardImage, favorites.has(member.id) && styles.favoriteImage]}
                  />
                  {favorites.has(member.id) && (
                    <View style={styles.favoriteOverlay}>
                      <FontAwesome name="heart" size={16} color="#ff6b6b" />
                    </View>
                  )}
                </TouchableOpacity>
                <View style={styles.memberInfo}>
                  <View style={styles.nameRow}>
                    <Text style={themedStyles.memberName} numberOfLines={1} ellipsizeMode="tail">
                      {member.name}
                      {member.status === 'Deceased' && ' (Deceased)'}
                    </Text>
                    <TouchableOpacity
                      onPress={() => toggleFavorite(member.id)}
                      style={styles.favoriteButton}
                    >
                      <FontAwesome
                        name={favorites.has(member.id) ? 'heart' : 'heart-o'}
                        size={20}
                        color="#ff6b6b"
                      />
                    </TouchableOpacity>
                  </View>
                  {member.occupation && (
                    <Text style={themedStyles.memberOccupation}>{member.occupation}</Text>
                  )}
                  {member.address && (
                    <Text style={themedStyles.memberAddress} numberOfLines={1}>
                      {member.address}
                    </Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Animated.View style={[styles.noResults, { opacity: fadeAnim }]}>
            <Feather name="search" size={48} color={isDarkMode ? '#4b5563' : '#d1d5db'} />
            <Text style={{ fontSize: 16, color: isDarkMode ? '#d1d5db' : '#6b7280', marginTop: 16 }}>
              No results found
            </Text>
            <Text style={{ color: isDarkMode ? '#9ca3af' : '#9ca3af', fontSize: 14, marginTop: 8 }}>
              Try another name
            </Text>
          </Animated.View>
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={showDetailModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={themedStyles.modalContainer}>
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: isDarkMode ? '#374151' : '#e5e7eb' },
            ]}
          >
            <TouchableOpacity onPress={popMember}>
              <Text style={styles.closeButton}>Back</Text>
            </TouchableOpacity>
            <Text style={themedStyles.modalTitle}>Profile</Text>
            <TouchableOpacity
              onPress={() => currentMember && shareProfile(currentMember)}
              style={styles.shareButton}
            >
              <Feather name="share" size={24} color="#2563eb" />
            </TouchableOpacity>
          </View>

          {currentMember && (
            <ScrollView style={styles.modalContent}>
              {/* Profile */}
              <View style={styles.profileImageContainer}>
                <TouchableOpacity
                  onPress={() => openImageModal(currentMember.image, currentMember.name)}
                >
                  <Image
                    source={currentMember.image}
                    style={[
                      styles.profileImage,
                      favorites.has(currentMember.id) && styles.favoriteProfileImage,
                    ]}
                  />
                  {favorites.has(currentMember.id) && (
                    <View style={styles.favoriteProfileOverlay}>
                      <FontAwesome name="heart" size={24} color="#ff6b6b" />
                    </View>
                  )}
                </TouchableOpacity>
                <View style={styles.profileNameRow}>
                  <Text style={[themedStyles.memberName, { fontSize: 24, fontWeight: '700' }]}>
                    {currentMember.name}
                    {currentMember.status === 'Deceased' && ' (Deceased)'}
                  </Text>
                  <TouchableOpacity
                    onPress={() => toggleFavorite(currentMember.id)}
                    style={styles.profileFavoriteButton}
                  >
                    <FontAwesome
                      name={favorites.has(currentMember.id) ? 'heart' : 'heart-o'}
                      size={28}
                      color="#ff6b6b"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actionsContainer}>
                {currentMember.status !== 'Deceased' && currentMember.phone && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#10b981' }]}
                    onPress={() => makeCall(currentMember.phone)}
                  >
                    <Feather name="phone" size={20} color="white" />
                    <Text style={styles.actionButtonText}>Call</Text>
                  </TouchableOpacity>
                )}
                {currentMember.status !== 'Deceased' && currentMember.phone && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#3b82f6' }]}
                    onPress={() => sendSMS(currentMember.phone)}
                  >
                    <Feather name="message" size={20} color="white" />
                    <Text style={styles.actionButtonText}>Message</Text>
                  </TouchableOpacity>
                )}
                {currentMember.email && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#8b5cf6' }]}
                    onPress={() => sendEmail(currentMember.email)}
                  >
                    <Feather name="mail" size={20} color="white" />
                    <Text style={styles.actionButtonText}>Email</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Details */}
              <View style={styles.detailsContainer}>
                {currentMember.status === 'Deceased' && (
                  <View style={[themedStyles.detailCard, { backgroundColor: '#fee2e2' }]}>
                    <Text style={{ color: '#b91c1c', fontWeight: '600' }}>Status: Deceased</Text>
                  </View>
                )}
                {currentMember.occupation && (
                  <View style={themedStyles.detailCard}>
                    <Text style={themedStyles.detailLabel}>OCCUPATION</Text>
                    <Text style={themedStyles.detailValue}>{currentMember.occupation}</Text>
                  </View>
                )}
                {currentMember.address && (
                  <View style={themedStyles.detailCard}>
                    <Text style={themedStyles.detailLabel}>ADDRESS</Text>
                    <Text style={themedStyles.detailValue}>{currentMember.address}</Text>
                    <View style={styles.buttonRow}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.blueButton]}
                        onPress={() => openInMaps(currentMember.address)}
                      >
                        <Feather name="map-pin" size={16} color="white" style={{ marginRight: 4 }} />
                        <Text style={styles.buttonText}>Open in Maps</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
                {currentMember.phone && (
                  <View style={themedStyles.detailCard}>
                    <Text style={themedStyles.detailLabel}>PHONE</Text>
                    <Text style={themedStyles.detailValue}>{currentMember.phone}</Text>
                  </View>
                )}
                {currentMember.spouseObj && (
                  <TouchableOpacity
                    style={themedStyles.detailCard}
                    onPress={() => pushMember(currentMember.spouseObj!)}
                  >
                    <Text style={themedStyles.detailLabel}>SPOUSE</Text>
                    <Text style={themedStyles.detailValue}>{currentMember.spouseObj.name}</Text>
                    {currentMember.spouseObj.occupation && (
                      <Text style={themedStyles.memberOccupation}>{currentMember.spouseObj.occupation}</Text>
                    )}
                    {currentMember.spouseObj.address && (
                      <Text style={themedStyles.memberAddress} numberOfLines={1}>
                        {currentMember.spouseObj.address}
                      </Text>
                    )}
                    <Text style={{ color: '#2563eb', fontSize: 14, marginTop: 4 }}>Tap to view profile →</Text>
                  </TouchableOpacity>
                )}
                {currentMember.children && currentMember.children.length > 0 && (
                  <View style={themedStyles.detailCard}>
                    <Text style={themedStyles.detailLabel}>CHILDREN</Text>
                    {currentMember.children.map((child) => (
                      <TouchableOpacity
                        key={child.id}
                        style={styles.childRow}
                        onPress={() => pushMember(child)}
                      >
                        <Image source={child.image} style={styles.childImage} />
                        <View style={styles.childInfo}>
                          <Text style={themedStyles.memberName}>{child.name}</Text>
                          {child.occupation && (
                            <Text style={themedStyles.memberOccupation}>{child.occupation}</Text>
                          )}
                        </View>
                        <Feather name="chevron-right" size={18} color={isDarkMode ? '#d1d5db' : '#6b7280'} />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        animationType="fade"
        transparent
        onRequestClose={closeImageModal}
      >
        <View style={themedStyles.imageModalBackground}>
          <StatusBar style="light" />
          <SafeAreaView style={themedStyles.imageModalHeader}>
            <View style={styles.imageModalHeaderContent}>
              <Text style={themedStyles.imageModalName}>{selectedImageName}</Text>
              <View style={styles.imageModalActions}>
                <TouchableOpacity
                  style={styles.imageModalActionButton}
                  onPress={() => currentMember && shareProfile(currentMember)}
                >
                  <Feather name="share" size={24} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.imageModalCloseButton}
                  onPress={closeImageModal}
                >
                  <Ionicons name="close" size={28} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
          <View style={styles.imageModalImageContainer}>
            <TouchableOpacity
              style={styles.imageModalImageTouchable}
              activeOpacity={1}
              onPress={closeImageModal}
            >
              {selectedImage && (
                <Animated.Image
                  source={selectedImage}
                  style={[
                    styles.imageModalImage,
                    { transform: [{ scale: imageScaleAnim }] },
                  ]}
                  resizeMode="contain"
                />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ✅ Styles (same as before)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: {
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  greetingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  greetingText: { fontSize: 16, fontWeight: '600', color: '#059669' },
  statsButton: { padding: 8, borderRadius: 12, backgroundColor: 'rgba(5, 150, 105, 0.1)' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#111827' },
  headerSubtitle: { fontSize: 14, color: '#6b7280' },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  favoritesBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ff6b6b', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, gap: 4 },
  favoritesText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
  toggleContainer: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 20, gap: 6 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', position: 'relative' },
  searchIcon: { position: 'absolute', left: 16, zIndex: 1 },
  searchInput: { backgroundColor: '#f9fafb', borderRadius: 12, paddingHorizontal: 48, paddingVertical: 12, fontSize: 16, borderWidth: 1, borderColor: '#d1d5db', flex: 1 },
  clearButton: { position: 'absolute', right: 16, zIndex: 1, padding: 4 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 12, paddingBottom: 20 },
  card: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginBottom: 16, borderRadius: 16, padding: 14, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  favoriteCard: { borderColor: '#ff6b6b', borderWidth: 2, backgroundColor: 'rgba(255, 107, 107, 0.05)' },
  cardContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cardImage: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
  favoriteImage: { borderWidth: 2, borderColor: '#ff6b6b' },
  favoriteOverlay: { position: 'absolute', top: -4, right: 12, backgroundColor: '#ffffff', borderRadius: 12, padding: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 },
  memberInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  memberName: { fontSize: 18, fontWeight: 'bold', flex: 1 },
  memberAge: { fontSize: 14, marginTop: 2 },
  memberOccupation: { fontSize: 14, marginTop: 2 },
  memberAddress: { fontSize: 12, marginTop: 4 },
  favoriteButton: { padding: 4 },
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  closeButton: { color: '#2563eb', fontSize: 16, fontWeight: '600' },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  shareButton: { padding: 4 },
  modalContent: { flex: 1, padding: 16 },
  profileImageContainer: { alignItems: 'center', marginBottom: 24 },
  profileImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: '#2563eb' },
  favoriteProfileImage: { borderColor: '#ff6b6b', borderWidth: 4 },
  favoriteProfileOverlay: { position: 'absolute', top: -8, right: -8, backgroundColor: '#ffffff', borderRadius: 20, padding: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  profileNameRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileFavoriteButton: { padding: 8 },
  actionsContainer: { flexDirection: 'row', marginBottom: 20, gap: 8 },
  actionButton: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, gap: 4 },
  actionButtonText: { color: 'white', fontWeight: '600', fontSize: 14 },
  detailsContainer: { gap: 14 },
  detailCard: { padding: 16, borderRadius: 12 },
  detailLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8, letterSpacing: 0.5 },
  detailValue: { fontSize: 16, fontWeight: '500', lineHeight: 22 },
  buttonRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  blueButton: { backgroundColor: '#2563eb' },
  buttonText: { color: 'white', fontWeight: '600', fontSize: 14 },
  hobbiesContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  hobbyTag: { backgroundColor: '#dbeafe', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  hobbyText: { fontSize: 14, color: '#1d4ed8', fontWeight: '500' },
  noResults: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  imageModalBackground: { flex: 1, backgroundColor: '#000000' },
  imageModalHeader: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1, backgroundColor: 'rgba(0,0,0,0.7)', paddingBottom: 10 },
  imageModalHeaderContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  imageModalName: { fontSize: 18, fontWeight: '600', color: '#ffffff', flex: 1, marginRight: 16 },
  imageModalActions: { flexDirection: 'row', gap: 12 },
  imageModalActionButton: { padding: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)' },
  imageModalCloseButton: { padding: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)' },
  imageModalImageContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageModalImageTouchable: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' },
  imageModalImage: { width: width, height: width * 1.2, maxWidth: width, maxHeight: '80%' },
  childRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8, backgroundColor: 'rgba(37, 99, 235, 0.05)', borderRadius: 12, marginTop: 8 },
  childImage: { width: 40, height: 40, borderRadius: 20, marginRight: 12 },
  childInfo: { flex: 1 },
});