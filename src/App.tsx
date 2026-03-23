import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Brain,
  Camera,
  CheckCircle2,
  Circle,
  ClipboardList,
  Droplets,
  Dumbbell,
  Heart,
  ImagePlus,
  LogOut,
  MessageSquare,
  Send,
  Share2,
  ThumbsUp,
  Trophy,
  Upload,
  UserCheck,
  UserCircle2,
  Users,
  Utensils,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type Condition = 'PCOS' | 'NervousSystem' | 'General';
type Role = 'user' | 'doctor';
type DietPlanKey = 'balanced' | 'weight-loss' | 'vegetarian' | 'diabetic-friendly';

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  condition?: Condition;
  disease?: string;
  dietPlan?: DietPlanKey;
  receiptName?: string;
  receiptDataUrl?: string;
  token?: string;
}

interface StoredUser extends User {
  password: string;
  createdAt: string;
}

interface Post {
  id: string;
  userName: string;
  userRole: string;
  content: string;
  likes: number;
  comments: string[];
  date: string;
  liked: boolean;
  image?: string;
  imageName?: string;
  tag?: string;
}

interface ProgressLog {
  date: string;
  weight: number;
  mood: string;
  workouts: number;
}

interface PatientSummary {
  id: string;
  name: string;
  condition: string;
  disease: string;
  completion: number;
  weightTrend: string;
  dietPlan: string;
  receiptName?: string;
}

interface AuthFormState {
  name: string;
  email: string;
  password: string;
  role: Role;
  condition: Condition;
  disease: string;
  dietPlan: DietPlanKey;
  receiptName: string;
  receiptDataUrl: string;
}

const initialProgress: ProgressLog[] = [
  { date: 'Mon', weight: 68.5, mood: 'Good', workouts: 1 },
  { date: 'Tue', weight: 68.2, mood: 'Calm', workouts: 1 },
  { date: 'Wed', weight: 68.2, mood: 'Anxious', workouts: 0 },
  { date: 'Thu', weight: 68.0, mood: 'Happy', workouts: 1 },
  { date: 'Fri', weight: 67.8, mood: 'Energetic', workouts: 1 },
  { date: 'Sat', weight: 67.9, mood: 'Good', workouts: 0 },
  { date: 'Sun', weight: 67.5, mood: 'Amazing', workouts: 1 },
];

const conditionWorkouts: Record<Condition, { id: number; name: string; duration: string; difficulty: string; steps: string }[]> = {
  PCOS: [
    { id: 1, name: 'Brisk Walking', duration: '30 mins', difficulty: 'Easy', steps: 'Steady pace walk, outdoors or on terrace. Keep breathing relaxed and posture upright.' },
    { id: 2, name: 'Bodyweight Strength Basics', duration: '20 mins', difficulty: 'Medium', steps: 'Perform squats, wall push-ups, lunges, and glute bridges to support metabolism.' },
    { id: 3, name: 'Pilates Core Flow', duration: '25 mins', difficulty: 'Medium', steps: 'Gentle mat pilates focusing on lower belly support, breath control, and posture.' },
    { id: 4, name: 'Restorative Yoga', duration: '15 mins', difficulty: 'Easy', steps: 'Include child pose, cat-cow, butterfly stretch, and guided deep breathing.' },
  ],
  NervousSystem: [
    { id: 1, name: 'Gentle Hatha Yoga', duration: '30 mins', difficulty: 'Easy', steps: 'Use slow movements, long exhales, and calming transitions to regulate the body.' },
    { id: 2, name: 'Breath Reset Practice', duration: '10 mins', difficulty: 'Easy', steps: 'Inhale for 4 seconds, hold for 4, exhale for 6 to 8 seconds, repeat slowly.' },
    { id: 3, name: 'Grounding Walk', duration: '20 mins', difficulty: 'Easy', steps: 'Walk mindfully while observing sounds, colors, and texture around you.' },
    { id: 4, name: 'Somatic Stretching', duration: '15 mins', difficulty: 'Easy', steps: 'Use gentle shoulder rolls, neck release, side bends, and light spine mobility.' },
  ],
  General: [
    { id: 1, name: 'Beginner Cardio Warm-up', duration: '15 mins', difficulty: 'Easy', steps: 'March in place, side taps, knee lifts, and gentle arm swings.' },
    { id: 2, name: 'Full Body Home Circuit', duration: '25 mins', difficulty: 'Medium', steps: 'Do chair squats, incline push-ups, dead bugs, and step-ups in 3 rounds.' },
    { id: 3, name: 'Stretch & Mobility', duration: '15 mins', difficulty: 'Easy', steps: 'Finish with hamstring stretch, hip opener, chest stretch, and spinal twists.' },
  ],
};

const baseConditionDiet: Record<Condition, { meal: string; menu: string; cost: string }[]> = {
  PCOS: [
    { meal: 'Breakfast', menu: 'Oats with flax seeds, curd, and 1 boiled egg / sprouts', cost: '₹30' },
    { meal: 'Lunch', menu: 'Dal, 1 jowar roti, paneer or chana, and spinach sabzi', cost: '₹50' },
    { meal: 'Snack', menu: 'Roasted chana or sprouted moong chaat', cost: '₹20' },
    { meal: 'Dinner', menu: 'Moong dal khichdi with vegetables and cucumber salad', cost: '₹40' },
  ],
  NervousSystem: [
    { meal: 'Breakfast', menu: 'Poha with peanuts and banana', cost: '₹25' },
    { meal: 'Lunch', menu: 'Brown rice, tofu or fish curry, beetroot salad', cost: '₹60' },
    { meal: 'Snack', menu: 'Walnuts and chamomile tea', cost: '₹35' },
    { meal: 'Dinner', menu: 'Warm vegetable soup with multigrain toast', cost: '₹40' },
  ],
  General: [
    { meal: 'Breakfast', menu: 'Banana peanut butter toast and milk', cost: '₹30' },
    { meal: 'Lunch', menu: 'Soya chunks or chicken curry with rice and curd', cost: '₹50' },
    { meal: 'Snack', menu: 'Fruit bowl with seeds', cost: '₹25' },
    { meal: 'Dinner', menu: 'Paneer wrap or egg bhurji with roti', cost: '₹40' },
  ],
};

const dietPlanMeta: Record<DietPlanKey, { title: string; note: string; tweak: (meal: string) => string }> = {
  balanced: {
    title: 'Balanced Recovery Plan',
    note: 'A simple all-round diet plan for steady energy, hormone support, and beginner-friendly nutrition.',
    tweak: (meal) => meal,
  },
  'weight-loss': {
    title: 'Budget Weight Management Plan',
    note: 'Higher fiber, lighter dinners, and better protein balance for safe weight control at home.',
    tweak: (meal) => `${meal} | Focus on smaller oil portions and extra salad.`,
  },
  vegetarian: {
    title: 'Vegetarian Strength Plan',
    note: 'Uses paneer, dal, curd, sprouts, tofu, chana, and seeds for affordable vegetarian protein.',
    tweak: (meal) => meal.replace('egg', 'paneer').replace('fish', 'tofu').replace('chicken', 'soyabean'),
  },
  'diabetic-friendly': {
    title: 'Low Sugar Friendly Plan',
    note: 'Built with lower refined sugar, slower carbs, and balanced meals to avoid spikes and crashes.',
    tweak: (meal) => `${meal} | Prefer multigrain / low-GI options and skip sugary drinks.`,
  },
};

const defaultPosts: Post[] = [
  {
    id: '1',
    userName: 'Anjali R.',
    userRole: 'User (PCOS)',
    content: 'Day 10 of yoga. Feeling more energetic and less bloated. Small wins matter 🌸',
    likes: 24,
    comments: ['Keep it up!', 'Amazing progress'],
    date: '2h ago',
    liked: false,
    tag: 'Progress Update',
  },
  {
    id: '2',
    userName: 'Dr. Vivek Mehta',
    userRole: 'Doctor',
    content: 'Tip for nervous system regulation: make your exhales longer than your inhales to help calm your body. 🧠',
    likes: 45,
    comments: ['Thank you doctor!', 'Very helpful'],
    date: '5h ago',
    liked: false,
    tag: 'Doctor Advice',
  },
  {
    id: '3',
    userName: 'Rahul K.',
    userRole: 'User (General)',
    content: 'Finished my beginner workout at home today. No gym, no excuses, only consistency 💪',
    likes: 12,
    comments: ['Superb!'],
    date: 'Yesterday',
    liked: false,
    tag: 'Motivation',
  },
];

const demoPatients = [
  { id: 'p1', name: 'Riya Sharma', condition: 'PCOS', disease: 'Irregular cycles', completion: 85, weightTrend: 'Down', dietPlan: 'Balanced Recovery Plan' },
  { id: 'p2', name: 'Amit Verma', condition: 'NervousSystem', disease: 'Anxiety & sleep imbalance', completion: 60, weightTrend: 'Stable', dietPlan: 'Low Sugar Friendly Plan' },
  { id: 'p3', name: 'Sneha Patil', condition: 'General', disease: 'Beginner weight management', completion: 90, weightTrend: 'Down', dietPlan: 'Budget Weight Management Plan' },
];

const defaultAuthForm: AuthFormState = {
  name: '',
  email: '',
  password: '',
  role: 'user',
  condition: 'General',
  disease: '',
  dietPlan: 'balanced',
  receiptName: '',
  receiptDataUrl: '',
};

const formatTimeAgo = () => 'Just now';

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getStoredUsers = (): StoredUser[] => {
  try {
    const data = localStorage.getItem('hs_users');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveStoredUsers = (users: StoredUser[]) => {
  localStorage.setItem('hs_users', JSON.stringify(users));
};

const getStoredPosts = (): Post[] => {
  try {
    const data = localStorage.getItem('hs_posts');
    return data ? JSON.parse(data) : defaultPosts;
  } catch {
    return defaultPosts;
  }
};

const saveStoredPosts = (posts: Post[]) => {
  localStorage.setItem('hs_posts', JSON.stringify(posts));
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'workouts' | 'diet' | 'progress' | 'community' | 'doctor'>('dashboard');
  const [isLogin, setIsLogin] = useState(true);
  const [authForm, setAuthForm] = useState<AuthFormState>(defaultAuthForm);
  const [authMessage, setAuthMessage] = useState('');

  const [water, setWater] = useState(0);
  const [checklist, setChecklist] = useState({ workout: false, diet: false, water: false });
  const [streak] = useState(3);
  const [completedWorkouts, setCompletedWorkouts] = useState<number[]>([]);

  const [posts, setPosts] = useState<Post[]>(defaultPosts);
  const [newPost, setNewPost] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [newPostImageName, setNewPostImageName] = useState('');

  const [weight, setWeight] = useState(67.5);
  const [mood, setMood] = useState('Happy');
  const [progressData, setProgressData] = useState<ProgressLog[]>(initialProgress);

  useEffect(() => {
    const savedUser = localStorage.getItem('hs_user');
    const savedPosts = getStoredPosts();
    setPosts(savedPosts);

    if (savedUser) {
      const parsed = JSON.parse(savedUser) as User;
      setCurrentUser(parsed);
      setView(parsed.role === 'doctor' ? 'doctor' : 'dashboard');
    }
  }, []);

  useEffect(() => {
    saveStoredPosts(posts);
  }, [posts]);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'user') return;

    const waterReminder = window.setTimeout(() => {
      if (water < 4) {
        alert('Reminder: drink some water and stay hydrated 💧');
      }
    }, 3500);

    const workoutReminder = window.setTimeout(() => {
      if (!checklist.workout) {
        alert('Reminder: your home workout is waiting for you 🏃');
      }
    }, 7000);

    return () => {
      window.clearTimeout(waterReminder);
      window.clearTimeout(workoutReminder);
    };
  }, [currentUser, water, checklist.workout]);

  const currentCondition: Condition = currentUser?.condition || 'General';
  const currentDietPlan: DietPlanKey = currentUser?.dietPlan || 'balanced';

  const dietRows = useMemo(() => {
    const base = baseConditionDiet[currentCondition];
    const tweak = dietPlanMeta[currentDietPlan].tweak;
    return base.map((row) => ({ ...row, menu: tweak(row.menu) }));
  }, [currentCondition, currentDietPlan]);

  const allPatients = useMemo<PatientSummary[]>(() => {
    const storedUsers = getStoredUsers().filter((user) => user.role === 'user');
    const mappedStoredUsers: PatientSummary[] = storedUsers.map((user, index) => ({
      id: user.id,
      name: user.name,
      condition: user.condition || 'General',
      disease: user.disease || 'Not provided',
      completion: 55 + ((index * 11) % 35),
      weightTrend: index % 2 === 0 ? 'Down' : 'Stable',
      dietPlan: user.dietPlan ? dietPlanMeta[user.dietPlan].title : 'Balanced Recovery Plan',
      receiptName: user.receiptName,
    }));

    const fallbackPatients: PatientSummary[] = demoPatients
      .filter((demo) => !mappedStoredUsers.some((stored) => stored.name === demo.name))
      .map((demo) => ({
        ...demo,
        receiptName: 'Uploaded by patient',
      }));

    return [...mappedStoredUsers, ...fallbackPatients];
  }, [currentUser]);

  const updateAuthForm = <K extends keyof AuthFormState>(key: K, value: AuthFormState[K]) => {
    setAuthForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setAuthForm((prev) => ({
      ...prev,
      receiptName: file.name,
      receiptDataUrl: dataUrl,
    }));
  };

  const handleCommunityImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setNewPostImage(dataUrl);
    setNewPostImageName(file.name);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage('');

    const simulatedToken = 'jwt-demo-token-health-app';
    const users = getStoredUsers();

    if (isLogin) {
      if (authForm.email === 'doctor@heal.com' && authForm.password === 'pass') {
        const doctorUser: User = {
          id: 'doctor-demo',
          name: 'Dr. Smith',
          email: authForm.email,
          role: 'doctor',
          token: simulatedToken,
        };
        setCurrentUser(doctorUser);
        localStorage.setItem('hs_user', JSON.stringify(doctorUser));
        localStorage.setItem('hs_token', simulatedToken);
        setView('doctor');
        return;
      }

      const matchedUser = users.find((user) => user.email === authForm.email && user.password === authForm.password);
      if (!matchedUser) {
        setAuthMessage('Invalid email or password. For doctor demo, use doctor@heal.com / pass.');
        return;
      }

      const userData: User = {
        id: matchedUser.id,
        name: matchedUser.name,
        email: matchedUser.email,
        role: matchedUser.role,
        condition: matchedUser.condition,
        disease: matchedUser.disease,
        dietPlan: matchedUser.dietPlan,
        receiptName: matchedUser.receiptName,
        receiptDataUrl: matchedUser.receiptDataUrl,
        token: simulatedToken,
      };

      setCurrentUser(userData);
      localStorage.setItem('hs_user', JSON.stringify(userData));
      localStorage.setItem('hs_token', simulatedToken);
      setView(userData.role === 'doctor' ? 'doctor' : 'dashboard');
      return;
    }

    if (authForm.role === 'user' && !authForm.receiptDataUrl) {
      setAuthMessage('Please upload your medical receipt or report before signing up.');
      return;
    }

    if (users.some((user) => user.email === authForm.email)) {
      setAuthMessage('An account with this email already exists. Please log in instead.');
      return;
    }

    const storedUser: StoredUser = {
      id: Math.random().toString(36).slice(2),
      name: authForm.name,
      email: authForm.email,
      password: authForm.password,
      role: authForm.role,
      condition: authForm.role === 'user' ? authForm.condition : undefined,
      disease: authForm.role === 'user' ? authForm.disease : undefined,
      dietPlan: authForm.role === 'user' ? authForm.dietPlan : undefined,
      receiptName: authForm.role === 'user' ? authForm.receiptName : undefined,
      receiptDataUrl: authForm.role === 'user' ? authForm.receiptDataUrl : undefined,
      token: simulatedToken,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...users, storedUser];
    saveStoredUsers(nextUsers);

    const userData: User = {
      id: storedUser.id,
      name: storedUser.name,
      email: storedUser.email,
      role: storedUser.role,
      condition: storedUser.condition,
      disease: storedUser.disease,
      dietPlan: storedUser.dietPlan,
      receiptName: storedUser.receiptName,
      receiptDataUrl: storedUser.receiptDataUrl,
      token: simulatedToken,
    };

    setCurrentUser(userData);
    localStorage.setItem('hs_user', JSON.stringify(userData));
    localStorage.setItem('hs_token', simulatedToken);
    setView(userData.role === 'doctor' ? 'doctor' : 'dashboard');
    setAuthForm(defaultAuthForm);
  };

  const handleLogout = () => {
    localStorage.removeItem('hs_user');
    localStorage.removeItem('hs_token');
    setCurrentUser(null);
    setIsLogin(true);
    setAuthForm(defaultAuthForm);
    setAuthMessage('');
    setNewPost('');
    setNewPostImage('');
    setNewPostImageName('');
  };

  const handleAddPost = () => {
    if (!currentUser || (!newPost.trim() && !newPostImage)) return;

    const post: Post = {
      id: Math.random().toString(36).slice(2),
      userName: currentUser.name,
      userRole: currentUser.role === 'doctor' ? 'Doctor' : `User (${currentUser.condition || 'General'})`,
      content: newPost.trim() || 'Shared a new progress update ✨',
      likes: 0,
      comments: [],
      date: formatTimeAgo(),
      liked: false,
      image: newPostImage || undefined,
      imageName: newPostImageName || undefined,
      tag: newPostImage ? 'Progress Photo' : 'Status Update',
    };

    setPosts((prev) => [post, ...prev]);
    setNewPost('');
    setNewPostImage('');
    setNewPostImageName('');
  };

  const handleShareProgressAsPost = () => {
    if (!currentUser) return;
    const post: Post = {
      id: Math.random().toString(36).slice(2),
      userName: currentUser.name,
      userRole: currentUser.role === 'doctor' ? 'Doctor' : `User (${currentUser.condition || 'General'})`,
      content: `Today I logged ${weight} kg, mood: ${mood}, and ${checklist.workout ? 'completed' : 'planned'} my workout. Staying consistent one day at a time!`,
      likes: 0,
      comments: [],
      date: formatTimeAgo(),
      liked: false,
      tag: 'Auto Progress Update',
    };
    setPosts((prev) => [post, ...prev]);
    setView('community');
  };

  const handleLikePost = (id: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
              liked: !post.liked,
            }
          : post,
      ),
    );
  };

  const logProgress = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'short' });
    const updatedData = [
      ...progressData,
      {
        date: today,
        weight: Number(weight),
        mood,
        workouts: checklist.workout ? 1 : 0,
      },
    ].slice(-7);

    setProgressData(updatedData);
    alert('Progress logged successfully! You can also share this update in the community.');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-violet-50 flex items-center justify-center p-4">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 bg-white rounded-[32px] shadow-2xl overflow-hidden border border-white/60">
          <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-violet-600 to-emerald-500 text-white p-10">
            <div>
              <div className="flex items-center space-x-3 mb-10">
                <Heart className="w-9 h-9 fill-current" />
                <span className="font-bold text-3xl tracking-tight">HealSync Care</span>
              </div>
              <h1 className="text-4xl font-bold leading-tight mb-4">Wellness support for real life, real budgets, and real health needs.</h1>
              <p className="text-white/85 text-base leading-7">
                Track home workouts, meal plans, progress, and healing routines designed for PCOS/PCOD,
                nervous system concerns, and complete beginners.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="font-semibold mb-1">Receipt Upload</p>
                <p className="text-white/80">Attach your report while signing up for better plan matching.</p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="font-semibold mb-1">Diet Choice</p>
                <p className="text-white/80">Choose a budget-friendly diet style that suits your goals.</p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="font-semibold mb-1">Progress Community</p>
                <p className="text-white/80">Share your updates with text and progress photos.</p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="font-semibold mb-1">Doctor Panel</p>
                <p className="text-white/80">Doctors can monitor assigned users and review their details.</p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 md:p-10">
            <div className="flex items-center justify-center lg:hidden mb-6 text-violet-600">
              <Heart className="w-8 h-8 fill-current mr-2" />
              <span className="font-bold text-2xl">HealSync Care</span>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 text-center mb-2">
              {isLogin ? 'Welcome back to your care journey' : 'Create your wellness account'}
            </h2>
            <p className="text-sm text-slate-500 text-center mb-8">
              {isLogin
                ? 'Login to continue with your workout, diet, and healing progress.'
                : 'Sign up with your health details so we can personalize your plan.'}
            </p>

            <form onSubmit={handleAuth} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => updateAuthForm('name', e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                    placeholder="Enter your name"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => updateAuthForm('email', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) => updateAuthForm('password', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="Enter password"
                />
              </div>

              {!isLogin && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                      <select
                        value={authForm.role}
                        onChange={(e) => updateAuthForm('role', e.target.value as Role)}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                      >
                        <option value="user">User / Patient</option>
                        <option value="doctor">Medical Professional / Doctor</option>
                      </select>
                    </div>

                    {authForm.role === 'user' && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Condition</label>
                        <select
                          value={authForm.condition}
                          onChange={(e) => updateAuthForm('condition', e.target.value as Condition)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                        >
                          <option value="General">General Beginner Fitness</option>
                          <option value="PCOS">PCOS / PCOD</option>
                          <option value="NervousSystem">Nervous System Issue</option>
                        </select>
                      </div>
                    )}
                  </div>

                  {authForm.role === 'user' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Enter Your Disease / Health Issue</label>
                        <input
                          type="text"
                          required
                          value={authForm.disease}
                          onChange={(e) => updateAuthForm('disease', e.target.value)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                          placeholder="Example: PCOD, thyroid, anxiety, knee pain"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Choose Your Diet Plan</label>
                        <select
                          value={authForm.dietPlan}
                          onChange={(e) => updateAuthForm('dietPlan', e.target.value as DietPlanKey)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                        >
                          <option value="balanced">Balanced Recovery Plan</option>
                          <option value="weight-loss">Budget Weight Management Plan</option>
                          <option value="vegetarian">Vegetarian Strength Plan</option>
                          <option value="diabetic-friendly">Low Sugar Friendly Plan</option>
                        </select>
                      </div>

                      <div className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/60 p-4">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Upload Receipt / Report</label>
                        <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-violet-400 transition text-sm font-medium text-slate-700">
                          <Upload className="w-4 h-4 text-violet-600" />
                          <span>{authForm.receiptName || 'Choose image or PDF screenshot'}</span>
                          <input type="file" accept="image/*" className="hidden" onChange={handleReceiptUpload} />
                        </label>
                        <p className="text-xs text-slate-500 mt-2">Upload a medical receipt, prescription, or report screenshot for plan reference.</p>
                        {authForm.receiptDataUrl && (
                          <img src={authForm.receiptDataUrl} alt="Receipt preview" className="mt-3 h-36 w-full object-cover rounded-xl border border-slate-200" />
                        )}
                      </div>
                    </>
                  )}
                </>
              )}

              {authMessage && <div className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-4 py-3">{authMessage}</div>}

              <button type="submit" className="w-full py-3 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700 transition">
                {isLogin ? 'Log In' : 'Sign Up'}
              </button>
            </form>

            <div className="mt-5 text-center text-sm text-slate-600">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setAuthMessage('');
                }}
                className="text-violet-600 font-semibold hover:underline"
              >
                {isLogin ? 'Sign up' : 'Log in'}
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600 border border-slate-100">
              <strong>Quick Demo Login:</strong>
              <br />
              Doctor: <code>doctor@heal.com</code> / <code>pass</code>
              <br />
              User: sign up first, then log in with your new credentials.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <nav className="w-full md:w-72 bg-white border-r border-slate-100 p-6 flex flex-col justify-between h-auto md:h-screen sticky top-0">
        <div>
          <div className="flex items-center space-x-2 text-violet-600 mb-8">
            <Heart className="w-8 h-8 fill-current" />
            <span className="font-bold text-xl tracking-tight">HealSync Care</span>
          </div>

          <ul className="space-y-2">
            {currentUser.role === 'user' && (
              <>
                <li>
                  <button onClick={() => setView('dashboard')} className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl font-medium text-sm transition ${view === 'dashboard' ? 'bg-violet-500 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <ClipboardList className="w-5 h-5" />
                    <span>Dashboard</span>
                  </button>
                </li>
                <li>
                  <button onClick={() => setView('workouts')} className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl font-medium text-sm transition ${view === 'workouts' ? 'bg-violet-500 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <Dumbbell className="w-5 h-5" />
                    <span>Workouts</span>
                  </button>
                </li>
                <li>
                  <button onClick={() => setView('diet')} className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl font-medium text-sm transition ${view === 'diet' ? 'bg-violet-500 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <Utensils className="w-5 h-5" />
                    <span>Diet Plan</span>
                  </button>
                </li>
                <li>
                  <button onClick={() => setView('progress')} className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl font-medium text-sm transition ${view === 'progress' ? 'bg-violet-500 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <BarChart3 className="w-5 h-5" />
                    <span>Progress</span>
                  </button>
                </li>
              </>
            )}

            {currentUser.role === 'doctor' && (
              <li>
                <button onClick={() => setView('doctor')} className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl font-medium text-sm transition ${view === 'doctor' ? 'bg-violet-500 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                  <UserCheck className="w-5 h-5" />
                  <span>Doctor Panel</span>
                </button>
              </li>
            )}

            <li>
              <button onClick={() => setView('community')} className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl font-medium text-sm transition ${view === 'community' ? 'bg-violet-500 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                <Users className="w-5 h-5" />
                <span>Community</span>
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          {currentUser.role === 'user' && (
            <div className="rounded-2xl bg-violet-50 border border-violet-100 p-4">
              <p className="text-xs uppercase tracking-wide font-semibold text-violet-600 mb-1">Your health details</p>
              <p className="text-sm font-semibold text-slate-800">{currentUser.disease || currentUser.condition}</p>
              <p className="text-xs text-slate-500 mt-1">Diet: {dietPlanMeta[currentDietPlan].title}</p>
              <p className="text-xs text-slate-500 mt-1">Receipt: {currentUser.receiptName || 'Uploaded during signup'}</p>
            </div>
          )}

          <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <UserCircle2 className="w-10 h-10 text-slate-400" />
              <div>
                <p className="font-semibold text-slate-800 text-sm">{currentUser.name}</p>
                <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-rose-500 transition">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 p-6 md:p-10 overflow-auto h-screen">
        {view === 'dashboard' && currentUser.role === 'user' && (
          <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Hello, {currentUser.name}! 👋</h1>
                <p className="text-slate-500 mt-1">
                  Focus area: {currentUser.condition === 'NervousSystem' ? 'Nervous System Support' : currentUser.condition} · Disease: {currentUser.disease}
                </p>
              </div>
              <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                <Trophy className="text-amber-500 w-5 h-5" />
                <span className="font-semibold text-slate-800">{streak} Day Streak</span>
              </div>
            </header>

            <section className="grid lg:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-violet-600 to-indigo-600 text-white p-6 rounded-3xl lg:col-span-2">
                <p className="text-sm uppercase tracking-[0.2em] text-white/70 mb-3">Today&apos;s personalized plan</p>
                <h2 className="text-2xl font-bold mb-2">{conditionWorkouts[currentCondition][0].name}</h2>
                <p className="text-white/85 mb-4">{conditionWorkouts[currentCondition][0].steps}</p>
                <div className="grid sm:grid-cols-3 gap-3 text-sm">
                  <div className="bg-white/10 rounded-2xl p-4">
                    <p className="text-white/70 mb-1">Duration</p>
                    <p className="font-semibold">{conditionWorkouts[currentCondition][0].duration}</p>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-4">
                    <p className="text-white/70 mb-1">Diet Plan</p>
                    <p className="font-semibold">{dietPlanMeta[currentDietPlan].title}</p>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-4">
                    <p className="text-white/70 mb-1">Focus</p>
                    <p className="font-semibold">{currentUser.disease}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-sky-500" />
                  Hydration Tracker
                </h3>
                <p className="text-xs text-slate-500 mb-4">Goal: 8 glasses today</p>
                <div className="text-4xl font-bold text-slate-800 mb-4">{water}/8</div>
                <div className="flex gap-1 mb-5">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className={`h-8 flex-1 rounded-full ${i < water ? 'bg-sky-500' : 'bg-slate-200'}`} />
                  ))}
                </div>
                <button onClick={() => setWater(Math.min(water + 1, 8))} className="w-full py-3 bg-sky-500 text-white rounded-xl font-semibold hover:bg-sky-600 transition">
                  + Add Glass
                </button>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-violet-500" />
                  Today&apos;s Checklist
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100" onClick={() => setChecklist({ ...checklist, workout: !checklist.workout })}>
                    <div className="flex items-center gap-3">
                      {checklist.workout ? <CheckCircle2 className="text-emerald-500" /> : <Circle className="text-slate-400" />}
                      <span className={`font-medium ${checklist.workout ? 'line-through text-slate-400' : 'text-slate-700'}`}>Complete home workout</span>
                    </div>
                    <span className="text-xs bg-violet-100 text-violet-700 px-3 py-1 rounded-full font-semibold">20 XP</span>
                  </li>
                  <li className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100" onClick={() => setChecklist({ ...checklist, diet: !checklist.diet })}>
                    <div className="flex items-center gap-3">
                      {checklist.diet ? <CheckCircle2 className="text-emerald-500" /> : <Circle className="text-slate-400" />}
                      <span className={`font-medium ${checklist.diet ? 'line-through text-slate-400' : 'text-slate-700'}`}>Follow selected diet plan</span>
                    </div>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-semibold">15 XP</span>
                  </li>
                  <li className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100" onClick={() => { setChecklist({ ...checklist, water: !checklist.water }); if (!checklist.water && water < 8) setWater(8); }}>
                    <div className="flex items-center gap-3">
                      {checklist.water ? <CheckCircle2 className="text-emerald-500" /> : <Circle className="text-slate-400" />}
                      <span className={`font-medium ${checklist.water ? 'line-through text-slate-400' : 'text-slate-700'}`}>Finish water intake target</span>
                    </div>
                    <span className="text-xs bg-sky-100 text-sky-700 px-3 py-1 rounded-full font-semibold">10 XP</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-xs uppercase tracking-wide font-semibold text-emerald-600 mb-2">Meal selected</p>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{dietPlanMeta[currentDietPlan].title}</h3>
                <p className="text-sm text-slate-500 mb-4">{dietPlanMeta[currentDietPlan].note}</p>
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                  <p className="text-xs text-emerald-700 font-semibold mb-1">Tonight&apos;s dinner</p>
                  <p className="text-sm text-slate-700">{dietRows[3]?.menu}</p>
                </div>
              </div>
            </section>

            <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Weekly Snapshot</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
                    <Tooltip />
                    <Line type="monotone" dataKey="weight" stroke="#8b5cf6" strokeWidth={3} name="Weight (kg)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        )}

        {view === 'workouts' && currentUser.role === 'user' && (
          <div className="space-y-6">
            <header>
              <h1 className="text-3xl font-bold text-slate-800">Your Home Workout Plan</h1>
              <p className="text-slate-500 mt-1">Exercises selected for {currentUser.condition} and your health issue: {currentUser.disease}.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {conditionWorkouts[currentCondition].map((exercise) => (
                <div key={exercise.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <h3 className="text-lg font-bold text-slate-800">{exercise.name}</h3>
                      <span className={`text-xs px-3 py-1 font-semibold rounded-full ${exercise.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' : exercise.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                        {exercise.difficulty}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-3">⏱️ {exercise.duration} · Beginner-friendly · Home-based</p>
                    <p className="text-sm text-slate-600 leading-6">{exercise.steps}</p>
                  </div>

                  <button
                    onClick={() => {
                      if (completedWorkouts.includes(exercise.id)) {
                        setCompletedWorkouts(completedWorkouts.filter((id) => id !== exercise.id));
                      } else {
                        setCompletedWorkouts([...completedWorkouts, exercise.id]);
                        setChecklist({ ...checklist, workout: true });
                      }
                    }}
                    className={`mt-6 w-full py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 ${completedWorkouts.includes(exercise.id) ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-600 text-white hover:bg-violet-700'}`}
                  >
                    {completedWorkouts.includes(exercise.id) ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        Completed
                      </>
                    ) : (
                      'Mark Complete'
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'diet' && currentUser.role === 'user' && (
          <div className="space-y-6">
            <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Your Selected Diet Plan</h1>
                <p className="text-slate-500 mt-1">{dietPlanMeta[currentDietPlan].title} · Designed around {currentUser.condition} and {currentUser.disease}.</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">
                <p className="text-sm font-semibold text-emerald-700">Chosen at signup</p>
                <p className="text-xs text-slate-500 mt-1">You can see your selected plan here every day.</p>
              </div>
            </header>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50">
                <h3 className="font-bold text-slate-800">{dietPlanMeta[currentDietPlan].title}</h3>
                <p className="text-sm text-slate-500 mt-1">{dietPlanMeta[currentDietPlan].note}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white text-slate-800 font-bold text-sm">
                      <th className="p-4">Meal Time</th>
                      <th className="p-4">Menu Items</th>
                      <th className="p-4">Estimated Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dietRows.map((item, index) => (
                      <tr key={index} className="border-t border-slate-100 text-sm text-slate-700 hover:bg-slate-50">
                        <td className="p-4 font-semibold text-violet-600">{item.meal}</td>
                        <td className="p-4">{item.menu}</td>
                        <td className="p-4 text-emerald-600 font-medium">{item.cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100">
              <h4 className="font-bold text-orange-800 mb-2 flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Daily food guidance
              </h4>
              <ul className="text-sm text-orange-700 space-y-2 list-disc list-inside">
                <li>Eat on time and avoid skipping breakfast, especially if you are new to fitness.</li>
                <li>Choose local seasonal foods and simple Indian meals to stay budget-friendly.</li>
                <li>Keep one protein source in each major meal to improve recovery and satiety.</li>
              </ul>
            </div>
          </div>
        )}

        {view === 'progress' && currentUser.role === 'user' && (
          <div className="space-y-8">
            <header>
              <h1 className="text-3xl font-bold text-slate-800">Progress Tracking</h1>
              <p className="text-slate-500 mt-1">Log your weight, mood, and workout progress, then share it with the community.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Weight Journey (kg)</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={progressData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="date" />
                      <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
                      <Tooltip />
                      <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} name="Weight" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                <h3 className="text-lg font-bold text-slate-800">Log Today</h3>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Current Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Today&apos;s Mood</label>
                  <select
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                  >
                    <option>Energetic</option>
                    <option>Happy</option>
                    <option>Calm</option>
                    <option>Anxious</option>
                    <option>Fatigued</option>
                    <option>Sad</option>
                  </select>
                </div>

                <button onClick={logProgress} className="w-full py-3 bg-violet-600 text-white font-semibold rounded-xl hover:bg-violet-700 transition">
                  Save Log
                </button>
                <button onClick={handleShareProgressAsPost} className="w-full py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition">
                  Share Progress in Community
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'community' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <header>
              <h1 className="text-3xl font-bold text-slate-800">Community Hub</h1>
              <p className="text-slate-500 mt-1">Share updates, progress photos, motivation, and doctor guidance in one place.</p>
            </header>

            <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 space-y-4">
              <textarea
                className="w-full p-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                placeholder="Share your progress, a thought, or how your workout went today..."
                rows={4}
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
              />

              {newPostImage && (
                <div className="rounded-2xl overflow-hidden border border-slate-200">
                  <img src={newPostImage} alt="Progress post preview" className="w-full max-h-80 object-cover" />
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap gap-3 items-center">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:border-violet-400 transition text-sm font-medium text-slate-700">
                    <ImagePlus className="w-4 h-4 text-violet-600" />
                    {newPostImageName || 'Upload progress image'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleCommunityImageUpload} />
                  </label>
                  {newPostImage && (
                    <button onClick={() => { setNewPostImage(''); setNewPostImageName(''); }} className="text-sm text-rose-600 font-medium">
                      Remove image
                    </button>
                  )}
                </div>

                <button onClick={handleAddPost} className="px-5 py-3 flex items-center justify-center gap-2 bg-violet-600 text-white font-semibold rounded-xl hover:bg-violet-700 transition text-sm">
                  <Send className="w-4 h-4" />
                  Post Update
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <UserCircle2 className="w-11 h-11 text-slate-400" />
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{post.userName}</h4>
                        <p className="text-xs text-slate-500">{post.userRole} • {post.date}</p>
                      </div>
                    </div>
                    {post.tag && <span className="text-xs font-semibold bg-violet-100 text-violet-700 px-3 py-1 rounded-full">{post.tag}</span>}
                  </div>

                  <p className="text-sm text-slate-700 mb-4 whitespace-pre-wrap leading-6">{post.content}</p>

                  {post.image && (
                    <div className="rounded-2xl overflow-hidden border border-slate-200 mb-4 bg-slate-50">
                      <img src={post.image} alt={post.imageName || 'Community progress post'} className="w-full max-h-[420px] object-cover" />
                    </div>
                  )}

                  <div className="flex items-center flex-wrap gap-6 text-sm pt-4 border-t border-slate-100">
                    <button onClick={() => handleLikePost(post.id)} className={`flex items-center gap-2 font-medium ${post.liked ? 'text-violet-600' : 'text-slate-500 hover:text-violet-600'}`}>
                      <ThumbsUp className={`w-4 h-4 ${post.liked ? 'fill-current' : ''}`} />
                      <span>{post.likes} Likes</span>
                    </button>
                    <button className="flex items-center gap-2 font-medium text-slate-500 hover:text-violet-600">
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.comments.length} Comments</span>
                    </button>
                    <button className="flex items-center gap-2 font-medium text-slate-500 hover:text-violet-600">
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'doctor' && currentUser.role === 'doctor' && (
          <div className="space-y-8">
            <header>
              <h1 className="text-3xl font-bold text-slate-800">Doctor Panel</h1>
              <p className="text-slate-500 mt-1">View patients, their selected health issues, diet plans, receipt uploads, and overall completion.</p>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800">Assigned Patients</h3>
                  <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-3 py-1 rounded-full">{allPatients.length} total</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {allPatients.map((patient) => (
                    <div key={patient.id} className="p-5 hover:bg-slate-50 transition">
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-violet-100 rounded-full text-violet-600 mt-1">
                            <UserCircle2 className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-800">{patient.name}</h4>
                            <p className="text-sm text-slate-500 mt-1">Condition: {patient.condition} · Disease: {patient.disease}</p>
                            <p className="text-sm text-slate-500 mt-1">Diet Plan: {patient.dietPlan}</p>
                            <p className="text-xs text-slate-400 mt-1">Receipt: {patient.receiptName || 'Uploaded by patient'}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 min-w-[220px]">
                          <div className="bg-slate-50 rounded-2xl p-3">
                            <p className="text-xs text-slate-500">Workout completion</p>
                            <p className="font-semibold text-slate-800 mt-1">{patient.completion}%</p>
                          </div>
                          <div className="bg-slate-50 rounded-2xl p-3">
                            <p className="text-xs text-slate-500">Weight trend</p>
                            <p className={`font-semibold mt-1 ${patient.weightTrend === 'Down' ? 'text-emerald-600' : 'text-slate-800'}`}>{patient.weightTrend}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-violet-600" />
                  Assign Personalized Plan
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Patient</label>
                    <select className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500">
                      {allPatients.map((patient) => (
                        <option key={patient.id}>{patient.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Custom Notes / Diet Adjustment</label>
                    <textarea
                      className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                      placeholder="Example: reduce high-impact moves, add protein to breakfast, increase water goal..."
                      rows={5}
                    />
                  </div>
                  <button onClick={() => alert('Plan updated and reminder sent to patient!')} className="w-full py-3 bg-violet-600 text-white font-semibold rounded-xl hover:bg-violet-700 transition">
                    Send Adjustments
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Patient Progress Snapshot</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
                    <Tooltip />
                    <Line type="monotone" dataKey="weight" stroke="#6366f1" strokeWidth={3} name="Avg patient weight trend" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </main>

      {currentUser.role === 'user' && (
        <button
          onClick={() => setView('community')}
          className="fixed bottom-6 right-6 md:hidden h-14 w-14 rounded-full bg-violet-600 text-white shadow-lg flex items-center justify-center"
          aria-label="Open community"
        >
          <Camera className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
