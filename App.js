import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image as ExpoImage } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const STORAGE_KEY = '@dog-todo/state-v1';
const OCCUPATION_SPRITE = require('./assets/dogs-occupations.png');
const RUNNING_DOG_GIFS = [
  require('./assets/dog_running_transparent.gif'),
  require('./assets/dog_suit_running_transparent.gif'),
  require('./assets/dog_golden_running_transparent.gif'),
  require('./assets/dog_doctor_running_transparent.gif'),
  require('./assets/dog_backpack_running_transparent.gif'),
  require('./assets/dog_fluffy_running_transparent.gif'),
  require('./assets/dog_sports_running_transparent.gif'),
  require('./assets/dog_hoodie_running_transparent.gif'),
  require('./assets/dog_cape_running_transparent.gif'),
];

const COLORS = {
  light: {
    primary: '#C7543F',
    primarySoft: '#FFE1D8',
    background: '#FFF8F3',
    surface: '#FFFFFF',
    surfaceSoft: '#FFF0EA',
    text: '#2B2523',
    muted: '#705F58',
    border: '#E7D8D1',
    success: '#2F8F65',
    error: '#B9383D',
    onPrimary: '#FFFFFF',
  },
  dark: {
    primary: '#F98969',
    primarySoft: '#59352E',
    background: '#1E1816',
    surface: '#2A211E',
    surfaceSoft: '#382925',
    text: '#FFF8F3',
    muted: '#D5C7C2',
    border: '#594741',
    success: '#70D2A4',
    error: '#FF8F8F',
    onPrimary: '#241714',
  },
};

const DOGS = [
  { name: '첫걸음 강아지', short: '첫걸음멍', description: '차근차근 한 걸음', type: 0, kind: 0, col: 0, row: 0, bg: '#FFE1D8' },
  { name: '정장 강아지', short: '정장멍', description: '오늘도 멋지게', type: 1, kind: 0, col: 1, row: 0, bg: '#E2EFFF' },
  { name: '골든 강아지', short: '골든멍', description: '밝고 힘찬 하루', type: 2, kind: 3, col: 2, row: 0, bg: '#FFF1C6' },
  { name: '의사 강아지', short: '의사멍', description: '건강한 하루', type: 3, kind: 1, col: 0, row: 1, bg: '#E2F7EB' },
  { name: '탐험 강아지', short: '탐험멍', description: '새로운 시작', type: 4, kind: 0, col: 1, row: 1, bg: '#FFF1C6' },
  { name: '돌봄 강아지', short: '돌봄멍', description: '주변을 포근하게', type: 5, kind: 4, col: 2, row: 1, bg: '#E8E2FF' },
  { name: '운동 강아지', short: '운동멍', description: '몸을 깨우는 시간', type: 6, kind: 2, col: 0, row: 2, bg: '#FFE2EF' },
  { name: '겨울 강아지', short: '겨울멍', description: '따뜻하게 쉬기', type: 7, kind: 1, col: 1, row: 2, bg: '#E2EFFF' },
  { name: '응원 강아지', short: '응원멍', description: '끝까지 함께하기', type: 8, kind: 5, col: 2, row: 2, bg: '#FFE1D8' },
];

const todayKey = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// 할 일 제목을 주제별 응원 문구 표에 연결한다.
// kind 0~6은 기존 강아지 캐릭터의 기본 주제와 호환되며,
// 그 뒤에 업무·서비스·집안일·반려동물·사소한 일 등을 세분화했다.
const TASK_MESSAGE_TABLE = [
  {
    id: 'general',
    label: '작은 성취',
    keywords: [],
    messages: [
      '오늘도 한 걸음 성장했어!',
      '작게 시작해서 멋지게 끝냈네!',
      '해낸 만큼 자신감도 자랐어!',
      '꾸준히 해낸 네가 정말 멋져!',
      '오늘의 작은 완료가 내일을 도와줄 거야!',
      '끝까지 해낸 마음이 반짝반짝 빛나!',
    ],
  },
  {
    id: 'health',
    label: '건강·회복',
    keywords: ['건강', '병원', '진료', '검진', '치료', '복약', '약 먹기', '약 챙기', '처방약', '비타민', '물 마시', 'water', 'health'],
    messages: [
      '몸과 마음을 잘 챙겼어!',
      '오늘의 나를 다정하게 돌봤네!',
      '건강한 선택을 하나 더했어!',
      '나를 위한 시간을 잘 지켜냈어!',
      '작은 돌봄이 내일의 힘이 될 거야!',
      '내 몸이 분명 고마워하고 있을 거야!',
    ],
  },
  {
    id: 'exercise',
    label: '운동·활동',
    keywords: ['운동', '걷기', '달리기', '조깅', '스트레칭', '헬스', '요가', '필라테스', '수영', '등산', 'exercise', 'run', 'workout'],
    messages: [
      '몸을 움직인 멋진 한 걸음이야!',
      '오늘의 에너지를 잘 채웠어!',
      '움직일수록 기분도 가벼워져!',
      '작은 운동이 큰 활력이 됐네!',
      '오늘도 힘차게 해냈어!',
      '꾸준히 움직이는 네 모습이 정말 멋져!',
    ],
  },
  {
    id: 'meal',
    label: '요리·식사',
    keywords: ['요리', '밥', '식사', '도시락', '아침', '점심', '저녁', '간식', '레시피', 'cook', 'meal'],
    messages: [
      '정성 가득한 일을 해냈어!',
      '맛있는 루틴을 하나 완성했네!',
      '차근차근 준비한 마음이 멋져!',
      '오늘도 나를 위한 한 끼를 챙겼어!',
      '정성을 쏟은 만큼 뿌듯함도 커졌어!',
      '든든한 하루를 만드는 데 성공했어!',
    ],
  },
  {
    id: 'cleaning',
    label: '청소·정리',
    keywords: ['청소', '정리', '정돈', '먼지', '청소기', '닦기', '쓸기', '걸레', '책상 정리', '서랍 정리', '방청소', 'clean'],
    messages: [
      '깔끔하게 하나 끝냈어!',
      '작은 정리가 큰 편안함이 됐어!',
      '정리한 만큼 마음도 가벼워졌네!',
      '쾌적한 공간을 직접 만들어냈어!',
      '미루지 않고 해낸 게 정말 멋져!',
      '깨끗해진 만큼 기분도 환해졌어!',
    ],
  },
  {
    id: 'creative',
    label: '취미·창작',
    keywords: ['그림', '글쓰기', '음악', '악기', '만들기', '사진', '영상', '취미', '그리기', 'draw', 'write', 'music'],
    messages: [
      '나만의 속도로 멋지게 해냈어!',
      '생각을 행동으로 옮긴 게 정말 좋아!',
      '오늘의 아이디어가 멋지게 피어났어!',
      '표현하고 만들어낸 네가 자랑스러워!',
      '한 줄, 한 음절도 소중한 진전이야!',
      '상상한 것을 현실로 한 발짝 옮겼어!',
    ],
  },
  {
    id: 'fun',
    label: '즐거움·놀이',
    keywords: ['웃기', '웃음', '재미', '게임', '영화', '드라마', '예능', '놀이', '즐기', 'fun', 'game', 'movie'],
    messages: [
      '즐거운 시간을 나에게 선물했어!',
      '웃을 수 있는 순간을 잘 만들어냈네!',
      '재미와 활력을 충전한 멋진 완료야!',
      '오늘의 기분 좋은 장면을 하나 더했어!',
      '즐겁게 해낸 일도 충분히 소중한 성취야!',
      '마음이 환해지는 시간을 잘 챙겼어!',
    ],
  },
  {
    id: 'study',
    label: '공부·성장',
    keywords: ['공부', '영어', '회화', '학습', '문제', '시험', '독서', '책', '과제', '수업', '자격증', '복습', 'study', 'english', 'read', 'homework'],
    messages: [
      '영어로 한 걸음 더 가까워졌어!',
      '집중해서 해낸 네가 정말 멋져!',
      '꾸준한 연습이 실력을 키워줘!',
      '오늘도 새로운 것을 배웠네!',
      '배울수록 자신감이 자라날 거야!',
      '오늘의 공부가 내일의 가능성을 넓혔어!',
    ],
  },
  {
    id: 'language',
    label: '언어·회화',
    keywords: ['영어', '회화', '말하기', '듣기', '단어', '발음', '외국어', '중국어', '일본어', '스페인어', 'language', 'conversation', 'speaking'],
    messages: [
      '오늘도 한마디 더 자신 있게 말했어!',
      '입 밖으로 꺼낸 연습이 실력으로 쌓이고 있어!',
      '듣고 말한 시간이 정말 값진 진전이야!',
      '조금씩 익숙해지는 네 모습이 멋져!',
      '오늘의 회화 연습이 내일의 자신감이 될 거야!',
      '새로운 표현 하나를 내 것으로 만들었네!',
    ],
  },
  {
    id: 'work',
    label: '업무·일',
    keywords: ['업무', '회사', '출근', '회의', '보고서', '프로젝트', '직장', '메일', '이메일', '기획', '발표', '마감', 'work', 'meeting', 'email'],
    messages: [
      '오늘의 업무를 또렷하게 완수했어!',
      '중요한 일을 하나씩 해낸 네가 멋져!',
      '집중해서 만든 결과가 빛나고 있어!',
      '책임감 있게 끝까지 해냈네!',
      '오늘의 한 가지 완료가 큰 진전이야!',
      '일을 해낸 만큼 마음에도 여유가 생겼어!',
    ],
  },
  {
    id: 'service',
    label: '서비스·고객응대',
    keywords: ['고객센터', '고객', '문의', '상담', '응대', '서비스', '주문', '결제', '환불', '배송', '접수', '예약변경', 'support', 'customer', 'service'],
    messages: [
      '누군가의 하루를 더 편하게 만들어줬어!',
      '친절하고 꼼꼼하게 해낸 네가 멋져!',
      '문제를 하나 해결하고 한층 성장했어!',
      '좋은 경험을 만드는 일에 힘을 보탰네!',
      '차분한 응대가 멋진 결과로 이어졌어!',
      '네가 건넨 도움과 배려가 오래 기억될 거야!',
    ],
  },
  {
    id: 'household',
    label: '집안일·살림',
    keywords: ['설거지', '빨래', '세탁', '다림질', '장보기', '식재료', '이불', '옷장', '싱크대', '주방', '욕실', '화장실', '집안일', '살림'],
    messages: [
      '생활을 돌보는 멋진 일을 해냈어!',
      '집을 위한 수고가 편안함으로 돌아올 거야!',
      '매일의 살림을 해낸 네가 정말 대단해!',
      '눈에 보이지 않는 중요한 일을 해냈네!',
      '정성껏 돌본 공간에서 좋은 하루가 시작될 거야!',
      '오늘의 집안일이 내일의 나를 도와줄 거야!',
    ],
  },
  {
    id: 'pet',
    label: '반려동물 돌봄',
    keywords: ['강아지', '반려견', '고양이', '반려동물', '사료', '급식', '배변', '동물병원', '산책시키', 'pet'],
    messages: [
      '소중한 친구에게 따뜻한 사랑을 전했어!',
      '오늘도 든든한 보호자가 되어줬네!',
      '작은 돌봄이 큰 행복이 되었을 거야!',
      '함께하는 시간을 정성껏 지켜냈어!',
      '네 다정함 덕분에 꼬리가 더 힘차게 흔들릴 거야!',
      '반려동물과의 하루를 포근하게 채웠어!',
    ],
  },
  {
    id: 'relationship',
    label: '관계·연락',
    keywords: ['가족', '친구', '부모님', '전화', '연락', '메시지', '카톡', '약속', '생일', '안부', '감사', '답장', 'relationship'],
    messages: [
      '소중한 사람과의 연결을 잘 돌봤어!',
      '따뜻한 마음을 행동으로 전했네!',
      '네 연락 하나가 누군가에게 힘이 됐을 거야!',
      '좋은 관계를 가꾸는 멋진 하루였어!',
      '마음을 나누는 일도 큰 성취야!',
      '다정함을 잊지 않은 네가 정말 멋져!',
    ],
  },
  {
    id: 'finance',
    label: '재정·행정',
    keywords: ['은행', '송금', '이체', '카드', '세금', '서류', '행정', '신청', '갱신', '청구서', '가계부', '예산', '보험', 'finance'],
    messages: [
      '미뤄두기 쉬운 중요한 일을 처리했어!',
      '꼼꼼하게 내 생활을 관리했네!',
      '오늘의 행정 한 걸음이 내일의 안심이 돼!',
      '차분하게 확인하고 해결한 네가 멋져!',
      '내 삶을 직접 정돈하는 힘이 생겼어!',
      '복잡한 일도 끝까지 해낸 게 정말 대단해!',
    ],
  },
  {
    id: 'selfcare',
    label: '자기관리',
    keywords: ['샤워', '씻기', '세수', '양치', '스킨케어', '화장', '머리', '면도', '미용', 'selfcare'],
    messages: [
      '나를 아끼는 루틴을 잘 지켜냈어!',
      '단정해진 모습만큼 기분도 산뜻해졌네!',
      '오늘의 나에게 정성을 선물했어!',
      '작은 자기관리가 자신감을 키워줘!',
      '내 몸과 마음을 소중히 대하는 모습이 멋져!',
      '나를 돌보는 시간을 당당하게 챙겼어!',
    ],
  },
  {
    id: 'rest',
    label: '휴식·수면',
    keywords: ['휴식', '잠', '수면', '낮잠', '명상', '호흡', '쉬기', '쉬어', '멍때리기', 'rest', 'sleep'],
    messages: [
      '잘 쉬는 것도 오늘의 중요한 할 일이야!',
      '회복을 위한 시간을 현명하게 챙겼어!',
      '잠시 멈춰서 나를 충전했네!',
      '충분히 쉬어야 더 멀리 갈 수 있어!',
      '오늘의 휴식이 내일의 활력이 될 거야!',
      '편안히 쉬어갈 줄 아는 네가 멋져!',
    ],
  },
  {
    id: 'errand',
    label: '외출·이동',
    keywords: ['외출', '출발', '이동', '운전', '지하철', '버스', '여행', '방문', '심부름', 'errand', 'travel'],
    messages: [
      '발걸음을 내디뎌 오늘을 움직였어!',
      '해야 할 곳까지 무사히 다녀왔네!',
      '작은 이동이 새로운 하루를 열어줬어!',
      '준비하고 움직인 네가 정말 부지런해!',
      '밖으로 한 걸음 나선 용기가 멋져!',
      '오늘의 여정을 잘 마무리했어!',
    ],
  },
  {
    id: 'small',
    label: '사소한 일',
    keywords: ['우편', '택배', '쓰레기', '분리수거', '충전', '알림', '메모', '확인', '보내기', '간단', '작은 일', 'quick'],
    messages: [
      '작아 보여도 꼭 필요한 일을 해냈어!',
      '미뤄두지 않고 바로 처리한 게 최고야!',
      '사소한 완료 하나가 하루를 가볍게 만들었네!',
      '작은 일도 정성껏 해낸 네가 멋져!',
      '이런 한 가지가 모여 멋진 하루가 돼!',
      '오늘의 잔일을 깔끔하게 정리했어!',
    ],
  },
];

const messageKindFor = (title) => {
  const text = String(title || '').toLowerCase().replace(/\s+/g, ' ');
  let bestIndex = 0;
  let bestScore = 0;

  TASK_MESSAGE_TABLE.forEach((category, index) => {
    if (index === 0) return;
    const matchedWords = category.keywords.filter((word) => text.includes(word.toLowerCase()));
    if (matchedWords.length === 0) return;
    const score = matchedWords.reduce((total, word) => total + (word.length * 2) + (text.startsWith(word.toLowerCase()) ? 2 : 0), 0);
    if (score > bestScore) {
      bestIndex = index;
      bestScore = score;
    }
  });

  return bestIndex;
};

const messagesForKind = (kind) => TASK_MESSAGE_TABLE[kind]?.messages || TASK_MESSAGE_TABLE[0].messages;
const messageLabelForKind = (kind) => TASK_MESSAGE_TABLE[kind]?.label || TASK_MESSAGE_TABLE[0].label;

function RunningGifAvatar({ dogType = 0, size = 136, wanderDistance = 110 }) {
  const wanderMotion = useRef(new Animated.Value(1)).current;
  const wanderFacing = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    wanderMotion.setValue(1);
    wanderFacing.setValue(-1);
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(90),
        Animated.timing(wanderMotion, { toValue: 0, duration: 1250, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(wanderFacing, { toValue: 1, duration: 1, useNativeDriver: true }),
        Animated.delay(90),
        Animated.timing(wanderMotion, { toValue: 1, duration: 1250, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(wanderFacing, { toValue: -1, duration: 1, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
      wanderMotion.setValue(1);
      wanderFacing.setValue(-1);
    };
  }, [wanderFacing, wanderMotion]);

  const wanderX = wanderMotion.interpolate({ inputRange: [0, 1], outputRange: [-wanderDistance, wanderDistance] });

  return (
    <Animated.View style={{ transform: [{ translateX: wanderX }] }}>
      <Animated.View style={{ transform: [{ scaleX: wanderFacing }] }}>
        <View style={{ width: size, height: size, overflow: 'hidden' }}>
          <ExpoImage
            source={RUNNING_DOG_GIFS[dogType] || RUNNING_DOG_GIFS[0]}
            contentFit="contain"
            style={{ width: size, height: size }}
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

function DogAvatar({ type, size = 92, motionKey = 0, animate = false, plainBackground = false, wander = false, wanderDistance = 0 }) {
  const dog = DOGS[type] || DOGS[0];
  const cellHeight = size * (341.333 / 512);
  const motion = useRef(new Animated.Value(0)).current;
  const wanderMotion = useRef(new Animated.Value(0)).current;
  const wanderFacing = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!animate && motionKey === 0) return undefined;
    motion.setValue(0);
    const walkCycle = Animated.sequence([
      Animated.timing(motion, { toValue: 1, duration: 145, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(motion, { toValue: 2, duration: 145, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(motion, { toValue: 3, duration: 145, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(motion, { toValue: 4, duration: 145, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(motion, { toValue: 0, duration: 180, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]);
    const animation = animate ? Animated.loop(walkCycle) : walkCycle;
    animation.start();
    return () => animation.stop();
  }, [animate, motion, motionKey]);

  useEffect(() => {
    if (!wander) return undefined;
    wanderMotion.setValue(1);
    wanderFacing.setValue(-1);
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(90),
        Animated.timing(wanderMotion, { toValue: 0, duration: 1250, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(wanderFacing, { toValue: 1, duration: 1, useNativeDriver: true }),
        Animated.delay(90),
        Animated.timing(wanderMotion, { toValue: 1, duration: 1250, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(wanderFacing, { toValue: -1, duration: 1, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
      wanderMotion.setValue(0);
      wanderFacing.setValue(1);
    };
  }, [wander, wanderFacing, wanderMotion]);

  const bodyBob = motion.interpolate({
    inputRange: [0, 1, 2, 3, 4],
    outputRange: [0, -2, 2, -2, 0],
  });
  const runTilt = motion.interpolate({
    inputRange: [0, 1, 2, 3, 4],
    outputRange: ['0deg', '-1.5deg', '0.5deg', '1.5deg', '0deg'],
  });
  const runSquash = motion.interpolate({
    inputRange: [0, 1, 2, 3, 4],
    outputRange: [1, 0.98, 1.02, 0.98, 1],
  });
  const legStride = motion.interpolate({
    inputRange: [0, 1, 2, 3, 4],
    outputRange: [0, -1.5, 1.5, -1.5, 0],
  });
  const legLift = motion.interpolate({
    inputRange: [0, 1, 2, 3, 4],
    outputRange: [0, 1, -1, 1, 0],
  });
  const wanderX = wanderMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [-wanderDistance, wanderDistance],
  });

  return (
    <Animated.View style={{ transform: [{ translateX: wanderDistance ? wanderX : 0 }] }}>
      <Animated.View style={{ transform: [{ scaleX: wanderDistance ? wanderFacing : 1 }, { translateY: bodyBob }, { rotate: runTilt }, { scaleY: runSquash }] }}>
      <View accessibilityLabel={`${dog.name} 캐릭터`} style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: plainBackground ? 'transparent' : dog.bg }]}>
      <View style={{ position: 'absolute', width: size, height: cellHeight, top: (size - cellHeight) / 2, overflow: 'hidden' }}>
        <Animated.View style={{ position: 'absolute', width: size, height: cellHeight * 0.72, overflow: 'hidden' }}>
          <Image
            source={OCCUPATION_SPRITE}
            resizeMode="stretch"
            style={{
              position: 'absolute',
              width: size * 3,
              height: size * 2,
              left: -dog.col * size,
              top: -dog.row * cellHeight,
            }}
          />
        </Animated.View>
        <View style={{ position: 'absolute', width: size, height: cellHeight * 0.38, bottom: 0, overflow: 'hidden' }}>
          <Animated.Image
            source={OCCUPATION_SPRITE}
            resizeMode="stretch"
            style={{ position: 'absolute', width: size * 3, height: size * 2, left: -dog.col * size, top: -(cellHeight * 0.62) - dog.row * cellHeight, transform: [{ translateX: legStride }, { translateY: legLift }] }}
          />
        </View>
      </View>
      </View>
      </Animated.View>
    </Animated.View>
  );
}

function RoundedButton({ title, onPress, colors, secondary = false, compact = false, accessibilityLabel }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compactButton,
        { backgroundColor: secondary ? colors.surface : colors.primary, borderColor: secondary ? colors.border : colors.primary },
        secondary && styles.secondaryButton,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.buttonText, { color: secondary ? colors.text : colors.onPrimary }]}>{title}</Text>
    </Pressable>
  );
}

export default function App() {
  const scheme = Platform.OS === 'web' ? 'light' : require('react-native').useColorScheme();
  const colors = scheme === 'dark' ? COLORS.dark : COLORS.light;
  const [tasks, setTasks] = useState([]);
  const [selectedDog, setSelectedDog] = useState(0);
  const [input, setInput] = useState('');
  const [ready, setReady] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [editText, setEditText] = useState('');
  const [encouragement, setEncouragement] = useState(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const [completionPulse, setCompletionPulse] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        const data = stored ? JSON.parse(stored) : null;
        setSelectedDog(Number.isInteger(data?.selectedDog) ? data.selectedDog : 0);
        setTasks(data?.date === todayKey() && Array.isArray(data.tasks) ? data.tasks : []);
      } catch (error) {
        setTasks([]);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const save = async (nextTasks = tasks, nextDog = selectedDog) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayKey(), tasks: nextTasks, selectedDog: nextDog }));
  };

  const completedCount = useMemo(() => tasks.filter((task) => task.done).length, [tasks]);
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const currentDog = DOGS[selectedDog] || DOGS[0];

  const addTask = () => {
    const title = input.trim();
    if (!title) return;
    const next = [...tasks, { id: `${Date.now()}`, title, done: false }];
    setTasks(next);
    setInput('');
    save(next);
  };

  const toggleTask = (index) => {
    const task = tasks[index];
    const next = tasks.map((item, itemIndex) => itemIndex === index ? { ...item, done: !item.done } : item);
    setTasks(next);
    save(next);
    if (!task.done) {
      const dogType = selectedDog;
      const messageKind = messageKindFor(task.title);
      const messageList = messagesForKind(messageKind);
      const startingIndex = Array.from(task.title).reduce((sum, character) => sum + character.charCodeAt(0), 0) % messageList.length;
      setCompletionPulse((value) => value + 1);
      setMessageIndex(startingIndex);
      setEncouragement({ title: task.title, dogType, messageKind, messageLabel: messageLabelForKind(messageKind) });
    }
  };

  const confirmDelete = (index) => {
    Alert.alert('할 일을 삭제할까요?', '삭제한 내용은 오늘 목록에서 사라져요.', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => {
        const next = tasks.filter((_, itemIndex) => itemIndex !== index);
        setTasks(next);
        save(next);
      } },
    ]);
  };

  const openEdit = (index) => {
    setEditIndex(index);
    setEditText(tasks[index].title);
  };

  const saveEdit = () => {
    const title = editText.trim();
    if (!title || editIndex === null) return;
    const next = tasks.map((task, index) => index === editIndex ? { ...task, title } : task);
    setTasks(next);
    setEditIndex(null);
    save(next);
  };

  const chooseDog = (index) => {
    setSelectedDog(index);
    save(tasks, index);
  };

  const closeEncouragement = () => {
    setEncouragement(null);
    setMessageIndex(0);
  };

  if (!ready) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <View style={styles.loading}><ActivityIndicator color={colors.primary} /><Text style={[styles.loadingText, { color: colors.muted }]}>할 일을 불러오는 중이에요…</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.headerDog, { backgroundColor: currentDog.bg }]}>
              <DogAvatar type={selectedDog} size={82} motionKey={completionPulse} plainBackground />
            </View>
            <View style={styles.headerCopy}>
              <Text style={[styles.title, { color: colors.text }]}>꼭해</Text>
              <Text style={[styles.muted, { color: colors.muted }]}>{currentDog.short}과 함께 시작해요.</Text>
            </View>
          </View>

          <View style={[styles.progressCard, { backgroundColor: colors.surfaceSoft }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionLabel, { color: colors.text }]}>오늘의 진행률</Text>
              <Text style={[styles.count, { color: colors.primary }]}>{completedCount}/{tasks.length} 완료</Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: colors.primarySoft }]}>
              <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: colors.primary }]} />
              {progress < 100 && (
                <View pointerEvents="none" style={[styles.progressDog, { left: `${progress}%` }]}>
                  <DogAvatar type={selectedDog} size={54} plainBackground />
                </View>
              )}
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.mutedBold, { color: colors.muted }]}>작게 나누면 시작하기 쉬워요</Text>
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="오늘 할 일 입력"
                value={input}
                onChangeText={setInput}
                onSubmitEditing={addTask}
                returnKeyType="done"
                placeholder="예: 문제 3개 풀기"
                placeholderTextColor={colors.muted}
                style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              />
              <RoundedButton title="추가" onPress={addTask} colors={colors} compact />
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>오늘의 할 일</Text>
          {tasks.length === 0 ? (
            <View style={[styles.empty, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <DogAvatar type={selectedDog} size={72} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>오늘 할 일이 아직 없어요</Text>
              <Text style={[styles.muted, { color: colors.muted }]}>작은 일부터 하나 추가해 볼까요?</Text>
            </View>
          ) : (
            tasks.map((task, index) => (
              <View key={task.id || `${task.title}-${index}`} style={[styles.taskCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: task.done }} accessibilityLabel={task.done ? '완료 취소' : '할 일 완료'} onPress={() => toggleTask(index)} style={[styles.check, { borderColor: task.done ? colors.success : colors.border, backgroundColor: task.done ? colors.success : 'transparent' }]}>
                  {task.done && <Text style={styles.checkMark}>✓</Text>}
                </Pressable>
                <Pressable onPress={() => openEdit(index)} style={styles.taskCopy} accessibilityLabel={`수정하려면 누르기: ${task.title}`}>
                  <Text style={[styles.taskTitle, { color: task.done ? colors.muted : colors.text, textDecorationLine: task.done ? 'line-through' : 'none' }]}>{task.title}</Text>
                  <Text style={[styles.small, { color: task.done ? colors.success : colors.muted }]}>{task.done ? '완료했어요' : '오늘 할 일'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="할 일 메뉴" onPress={() => Alert.alert('할 일 메뉴', undefined, [{ text: '취소', style: 'cancel' }, { text: '수정', onPress: () => openEdit(index) }, { text: '삭제', style: 'destructive', onPress: () => confirmDelete(index) }])} style={styles.moreButton}>
                  <Text style={[styles.more, { color: colors.muted }]}>⋮</Text>
                </Pressable>
              </View>
            ))
          )}

          <Text style={[styles.sectionTitle, { color: colors.text }]}>오늘 함께할 강아지</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dogRow}>
            {DOGS.map((dog, index) => (
              <Pressable key={dog.name} accessibilityRole="radio" accessibilityState={{ selected: selectedDog === index }} accessibilityLabel={`${dog.name}${selectedDog === index ? ', 선택됨' : ', 선택하려면 누르기'}`} onPress={() => chooseDog(index)} style={({ pressed }) => [styles.dogCard, { backgroundColor: colors.surface, borderColor: selectedDog === index ? colors.primary : colors.border, borderWidth: selectedDog === index ? 2 : 1 }, pressed && styles.pressed]}>
                <DogAvatar type={dog.type} size={66} plainBackground />
                <Text style={[styles.dogName, { color: colors.text }]}>{dog.short}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={editIndex !== null} transparent animationType="fade" onRequestClose={() => setEditIndex(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>할 일 수정</Text>
            <TextInput autoFocus value={editText} onChangeText={setEditText} style={[styles.editInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]} />
            <View style={styles.modalActions}>
              <RoundedButton title="취소" onPress={() => setEditIndex(null)} colors={colors} secondary compact />
              <RoundedButton title="저장" onPress={saveEdit} colors={colors} compact />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(encouragement)} transparent animationType="none" onRequestClose={closeEncouragement}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.encouragementCard, { backgroundColor: colors.surface }]}>
              <View style={styles.wanderStage}>
                <RunningGifAvatar key={`${encouragement?.title ?? ''}-${encouragement?.dogType ?? 0}`} dogType={encouragement?.dogType ?? 0} size={136} wanderDistance={110} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.text }]}>‘{encouragement?.title}’ 완료!</Text>
            <Text style={[styles.small, { color: colors.muted }]}>{encouragement?.messageLabel} 응원</Text>
            <Text style={[styles.encouragement, { color: colors.primary }]}>{encouragement && messagesForKind(encouragement.messageKind ?? 0)[messageIndex % messagesForKind(encouragement.messageKind ?? 0).length]}</Text>
            <Text style={[styles.note, { color: colors.muted }]}>이 응원은 일상적인 동기 부여를 위한 메시지예요.</Text>
            <View style={styles.modalActions}>
              <RoundedButton title="다른 응원 보기" onPress={() => {
                const kind = encouragement?.messageKind ?? 0;
                setMessageIndex((value) => (value + 1) % messagesForKind(kind).length);
              }} colors={colors} secondary compact />
              <RoundedButton title="확인" onPress={closeEncouragement} colors={colors} compact />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, borderWidth: 1, padding: 16 },
  headerDog: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  headerCopy: { flex: 1, paddingLeft: 16 },
  title: { fontSize: 24, lineHeight: 31, fontWeight: '700' },
  muted: { fontSize: 14, lineHeight: 21 },
  mutedBold: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  progressCard: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, marginTop: 16 },
  sectionLabel: { fontSize: 16, fontWeight: '700' },
  count: { fontSize: 16, fontWeight: '700' },
  progressTrack: { height: 8, borderRadius: 8, marginTop: 10, position: 'relative' },
  progressFill: { height: 8, borderRadius: 8 },
  progressDog: { position: 'absolute', width: 54, height: 54, top: -27, marginLeft: -27, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginTop: 16 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  input: { flex: 1, height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  button: { height: 52, minWidth: 84, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  compactButton: { height: 44, minWidth: 78 },
  secondaryButton: { borderWidth: 1 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 10 },
  empty: { minHeight: 190, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginTop: 10, marginBottom: 4 },
  taskCard: { minHeight: 72, borderRadius: 16, borderWidth: 1, padding: 8, flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  check: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', marginTop: -2 },
  taskCopy: { flex: 1, paddingHorizontal: 8, minHeight: 52, justifyContent: 'center' },
  taskTitle: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  small: { fontSize: 12, lineHeight: 17, marginTop: 3 },
  moreButton: { width: 48, height: 52, alignItems: 'center', justifyContent: 'center' },
  more: { fontSize: 26, lineHeight: 28 },
  dogRow: { paddingBottom: 4 },
  dogCard: { width: 102, height: 124, borderRadius: 16, padding: 8, alignItems: 'center', marginRight: 8 },
  dogName: { fontSize: 12, fontWeight: '700', marginTop: 5 },
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ear: { position: 'absolute', top: '25%', borderRadius: 8, transform: [{ rotate: '35deg' }] },
  leftEar: { left: '18%' },
  rightEar: { right: '18%', transform: [{ rotate: '-35deg' }] },
  body: { position: 'absolute', top: '56%' },
  head: { position: 'absolute', top: '27%', alignItems: 'center' },
  eye: { position: 'absolute', backgroundColor: '#48332C' },
  muzzle: { position: 'absolute', backgroundColor: '#F4C294' },
  nose: { position: 'absolute', backgroundColor: '#48332C' },
  glasses: { position: 'absolute', borderRadius: 7 },
  cross: { position: 'absolute', width: 15, height: 15, backgroundColor: '#FFFFFF', borderRadius: 4 },
  crossVertical: { position: 'absolute', left: 6, top: 2, width: 3, height: 11, backgroundColor: '#CF4D52' },
  crossHorizontal: { position: 'absolute', left: 2, top: 6, width: 11, height: 3, backgroundColor: '#CF4D52' },
  headband: { position: 'absolute', backgroundColor: '#F6DE5B', borderRadius: 5 },
  chefHat: { position: 'absolute', backgroundColor: '#FFFFFF', borderRadius: 7 },
  clipboard: { position: 'absolute', backgroundColor: '#FFFFFF', borderRadius: 2 },
  beret: { position: 'absolute', backgroundColor: '#425B91', borderRadius: 12, transform: [{ rotate: '-8deg' }] },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 14 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(20, 12, 10, 0.48)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 420, borderRadius: 20, padding: 22 },
  encouragementCard: { alignItems: 'center' },
  wanderStage: { width: '100%', height: 170, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 20, lineHeight: 27, fontWeight: '700', textAlign: 'center', marginTop: 10 },
  editInput: { height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16, marginTop: 18 },
  modalActions: { flexDirection: 'row', gap: 8, width: '100%', justifyContent: 'flex-end', marginTop: 18 },
  encouragement: { fontSize: 20, lineHeight: 28, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  note: { fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 10 },
});
