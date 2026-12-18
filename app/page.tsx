"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { getSupabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio?: string;
  is_online?: boolean;
};

type ChatMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string | null;
  message_type: string;
  reply_to_id?: string | null;
  edited_at?: string | null;
  created_at: string;
  attachment_url?: string;
  attachment_name?: string;
};

type MessageReaction = { message_id: string; user_id: string; reaction: string };

type Conversation = {
  id: string;
  title: string | null;
  is_group: boolean;
  updated_at: string;
};

const languages = [
  { code: "az", label: "AZ", title: "Azərbaycan" },
  { code: "uz", label: "UZ", title: "O‘zbek" },
  { code: "tr", label: "TR", title: "Türkçe" },
  { code: "en", label: "EN", title: "English" },
  { code: "ru", label: "RU", title: "Русский" },
  { code: "ar", label: "AR", title: "العربية" }
];

const copy = {
  az: { welcome: "Dinogram-a xoş gəlmisən", subtitle: "Dünyanla əlaqədə qal.", email: "E-poçt ünvanı", password: "Şifrə", name: "Adın", login: "Daxil ol", signup: "Hesab yarat", switchIn: "Artıq hesabın var? Daxil ol", switchUp: "Hesabın yoxdur? Qeydiyyatdan keç", chats: "Söhbətlər", search: "İstifadəçi axtar", empty: "Hələ söhbətin yoxdur", emptySub: "Yeni söhbət başlatmaq üçün istifadəçi axtar.", message: "Mesaj yaz...", send: "Göndər", logout: "Çıxış", online: "onlayn", setup: "Supabase bağlantısı qurulmayıb", setupSub: ".env.local faylında Supabase URL və Publishable Key əlavə et.", back: "Geri", newChat: "Yeni söhbət", noUser: "İstifadəçi tapılmadı", loading: "Yüklənir...", select: "Söhbət seç və ya yenisini başlat" },
  uz: { welcome: "Dinogram-ga xush kelibsiz", subtitle: "Dunyongiz bilan aloqada qoling.", email: "Elektron pochta", password: "Parol", name: "Ismingiz", login: "Kirish", signup: "Hisob yaratish", switchIn: "Hisobingiz bormi? Kirish", switchUp: "Hisobingiz yo‘qmi? Ro‘yxatdan o‘ting", chats: "Suhbatlar", search: "Foydalanuvchini qidirish", empty: "Hozircha suhbat yo‘q", emptySub: "Yangi suhbat boshlash uchun foydalanuvchi qidiring.", message: "Xabar yozing...", send: "Yuborish", logout: "Chiqish", online: "onlayn", setup: "Supabase ulanmagan", setupSub: ".env.local fayliga Supabase URL va Publishable Key kiriting.", back: "Orqaga", newChat: "Yangi suhbat", noUser: "Foydalanuvchi topilmadi", loading: "Yuklanmoqda...", select: "Suhbatni tanlang yoki yangisini boshlang" },
  tr: { welcome: "Dinogram'a hoş geldin", subtitle: "Dünyanla bağlantıda kal.", email: "E-posta adresi", password: "Şifre", name: "Adın", login: "Giriş yap", signup: "Hesap oluştur", switchIn: "Hesabın var mı? Giriş yap", switchUp: "Hesabın yok mu? Kayıt ol", chats: "Sohbetler", search: "Kullanıcı ara", empty: "Henüz sohbetin yok", emptySub: "Yeni sohbet başlatmak için kullanıcı ara.", message: "Mesaj yaz...", send: "Gönder", logout: "Çıkış", online: "çevrimiçi", setup: "Supabase bağlantısı kurulmadı", setupSub: ".env.local dosyasına Supabase URL ve Publishable Key ekle.", back: "Geri", newChat: "Yeni sohbet", noUser: "Kullanıcı bulunamadı", loading: "Yükleniyor...", select: "Sohbet seç veya yeni bir tane başlat" },
  en: { welcome: "Welcome to Dinogram", subtitle: "Stay connected to your world.", email: "Email address", password: "Password", name: "Your name", login: "Sign in", signup: "Create account", switchIn: "Already have an account? Sign in", switchUp: "New to Dinogram? Create an account", chats: "Chats", search: "Search people", empty: "No conversations yet", emptySub: "Search for someone to start a conversation.", message: "Write a message...", send: "Send", logout: "Sign out", online: "online", setup: "Supabase is not connected", setupSub: "Add your Supabase URL and Publishable Key to .env.local.", back: "Back", newChat: "New chat", noUser: "No user found", loading: "Loading...", select: "Choose a chat or start a new one" },
  ru: { welcome: "Добро пожаловать в Dinogram", subtitle: "Оставайтесь на связи с миром.", email: "Электронная почта", password: "Пароль", name: "Ваше имя", login: "Войти", signup: "Создать аккаунт", switchIn: "Уже есть аккаунт? Войти", switchUp: "Нет аккаунта? Зарегистрироваться", chats: "Чаты", search: "Поиск пользователей", empty: "Пока нет чатов", emptySub: "Найдите пользователя, чтобы начать общение.", message: "Написать сообщение...", send: "Отправить", logout: "Выйти", online: "в сети", setup: "Supabase не подключён", setupSub: "Добавьте URL Supabase и Publishable Key в .env.local.", back: "Назад", newChat: "Новый чат", noUser: "Пользователь не найден", loading: "Загрузка...", select: "Выберите чат или начните новый" },
  ar: { welcome: "مرحباً بك في Dinogram", subtitle: "ابقَ على اتصال بعالمك.", email: "البريد الإلكتروني", password: "كلمة المرور", name: "اسمك", login: "تسجيل الدخول", signup: "إنشاء حساب", switchIn: "لديك حساب؟ سجل الدخول", switchUp: "ليس لديك حساب؟ أنشئ حساباً", chats: "المحادثات", search: "ابحث عن مستخدم", empty: "لا توجد محادثات بعد", emptySub: "ابحث عن شخص لبدء محادثة.", message: "اكتب رسالة...", send: "إرسال", logout: "تسجيل الخروج", online: "متصل", setup: "لم يتم ربط Supabase", setupSub: "أضف رابط Supabase ومفتاح النشر إلى .env.local.", back: "رجوع", newChat: "محادثة جديدة", noUser: "لم يتم العثور على مستخدم", loading: "جار التحميل...", select: "اختر محادثة أو ابدأ واحدة جديدة" }
} as const;

type Language = keyof typeof copy;

const profileLabels = {
  az: { edit: "Profili redaktə et", display: "Görünən ad", username: "İstifadəçi adı", bio: "Haqqımda", language: "Tətbiqin dili", save: "Yadda saxla", cancel: "Ləğv et", saved: "Profil yeniləndi.", invalid: "İstifadəçi adı 3–24 simvol olmalı, hərf, rəqəm və alt xətdən ibarət olmalıdır." },
  uz: { edit: "Profilni tahrirlash", display: "Ko‘rinadigan ism", username: "Foydalanuvchi nomi", bio: "Men haqimda", language: "Ilova tili", save: "Saqlash", cancel: "Bekor qilish", saved: "Profil yangilandi.", invalid: "Foydalanuvchi nomi 3–24 belgi bo‘lib, harf, raqam va pastki chiziqdan iborat bo‘lishi kerak." },
  tr: { edit: "Profili düzenle", display: "Görünen ad", username: "Kullanıcı adı", bio: "Hakkımda", language: "Uygulama dili", save: "Kaydet", cancel: "Vazgeç", saved: "Profil güncellendi.", invalid: "Kullanıcı adı 3–24 karakter olmalı; harf, rakam ve alt çizgi içermelidir." },
  en: { edit: "Edit profile", display: "Display name", username: "Username", bio: "Bio", language: "App language", save: "Save changes", cancel: "Cancel", saved: "Profile updated.", invalid: "Username must be 3–24 characters using letters, numbers, or underscores." },
  ru: { edit: "Изменить профиль", display: "Отображаемое имя", username: "Имя пользователя", bio: "О себе", language: "Язык приложения", save: "Сохранить", cancel: "Отмена", saved: "Профиль обновлён.", invalid: "Имя пользователя: 3–24 символа, только буквы, цифры и подчёркивание." },
  ar: { edit: "تعديل الملف الشخصي", display: "الاسم الظاهر", username: "اسم المستخدم", bio: "نبذة عني", language: "لغة التطبيق", save: "حفظ", cancel: "إلغاء", saved: "تم تحديث الملف الشخصي.", invalid: "يجب أن يتكون اسم المستخدم من 3 إلى 24 حرفاً أو رقماً أو شرطة سفلية." }
} as const;

function initials(profile?: Partial<Profile> | null) {
  const text = profile?.display_name || profile?.username || "D";
  return text.slice(0, 1).toUpperCase();
}

export default function Home() {
  const supabase = getSupabase();
  const [language, setLanguage] = useState<Language>("az");
  const t = copy[language];
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reactions, setReactions] = useState<MessageReaction[]>([]);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [search, setSearch] = useState("");
  const [people, setPeople] = useState<Profile[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [profileDisplayName, setProfileDisplayName] = useState("");
  const [profileUsername, setProfileUsername] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [profileLanguage, setProfileLanguage] = useState<Language>("az");
  const [profileSaving, setProfileSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [mediaInputKey, setMediaInputKey] = useState(0);
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const pl = profileLabels[language];

  const rtl = language === "ar";

  const loadProfile = useCallback(async (current: User) => {
    if (!supabase) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", current.id).maybeSingle();
    if (data) {
      setProfile(data as Profile);
      const savedLanguage = (data.preferred_language || "az") as Language;
      if (savedLanguage in copy) setLanguage(savedLanguage);
    }
    else {
      const fallback = { id: current.id, display_name: current.user_metadata?.display_name || current.email?.split("@")[0] || "Dinogram user", preferred_language: language };
      const { data: created } = await supabase.from("profiles").upsert(fallback).select("*").single();
      if (created) setProfile(created as Profile);
    }
  }, [supabase, language]);

  const loadConversations = useCallback(async () => {
    if (!supabase || !user) return;
    const { data: memberships } = await supabase.from("conversation_participants").select("conversation_id").eq("user_id", user.id);
    const ids = (memberships || []).map((item: { conversation_id: string }) => item.conversation_id);
    if (!ids.length) { setConversations([]); return; }
    const { data } = await supabase.from("conversations").select("id,title,is_group,updated_at").in("id", ids).order("updated_at", { ascending: false });
    const { data: participants } = await supabase.from("conversation_participants").select("conversation_id,user_id").in("conversation_id", ids).neq("user_id", user.id);
    const otherIds = Array.from(new Set((participants || []).map((item: { user_id: string }) => item.user_id)));
    const { data: otherProfiles } = otherIds.length
      ? await supabase.from("profiles").select("id,display_name,username").in("id", otherIds)
      : { data: [] as { id: string; display_name: string | null; username: string | null }[] };
    const names = new Map((otherProfiles || []).map((person: { id: string; display_name: string | null; username: string | null }) => [person.id, person.display_name || person.username || "Dinogram user"]));
    const participantByChat = new Map((participants || []).map((item: { conversation_id: string; user_id: string }) => [item.conversation_id, item.user_id]));
    setConversations((data || []).map((chat: Conversation) => ({
      ...chat,
      title: chat.title || names.get(participantByChat.get(chat.id) || "") || "Private conversation"
    })));
  }, [supabase, user]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!user) return;
    // These functions perform asynchronous Supabase reads; state updates occur only after the requests resolve.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProfile(user);
    void loadConversations();
  }, [user, loadProfile, loadConversations]);

  useEffect(() => {
    if (!supabase || !selected || !user) return;
    let alive = true;
    const fetchMessages = async () => {
      const { data, error } = await supabase.from("messages").select("*").eq("conversation_id", selected.id).is("deleted_at", null).order("created_at", { ascending: true }).limit(100);
      if (alive && !error) setMessages((data || []) as ChatMessage[]);
    };
    void fetchMessages();
    const channel = supabase.channel("dinogram-chat-" + selected.id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: "conversation_id=eq." + selected.id }, (payload) => {
        const incoming = payload.new as ChatMessage;
        setMessages((current) => current.some((item) => item.id === incoming.id) ? current : [...current, incoming]);
      }).subscribe();
    return () => { alive = false; void supabase.removeChannel(channel); };
  }, [supabase, selected, user]);

  useEffect(() => {
    if (!supabase || !selected || messages.length === 0) return;
    let alive = true;
    const ids = messages.map((message) => message.id);
    void supabase.from("message_reactions").select("message_id,user_id,reaction").in("message_id", ids)
      .then(({ data, error }) => { if (alive && !error) setReactions((data || []) as MessageReaction[]); });
    return () => { alive = false; };
  }, [supabase, selected, messages.map((message) => message.id).join("|")]);

  async function toggleReaction(messageId: string, emoji: string) {
    if (!supabase || !user) return;
    const existing = reactions.find((item) => item.message_id === messageId && item.user_id === user.id && item.reaction === emoji);
    if (existing) {
      const { error } = await supabase.from("message_reactions").delete().eq("message_id", messageId).eq("user_id", user.id).eq("reaction", emoji);
      if (error) { setNotice(error.message); return; }
      setReactions((current) => current.filter((item) => !(item.message_id === messageId && item.user_id === user.id && item.reaction === emoji)));
    } else {
      const { data, error } = await supabase.from("message_reactions").insert({ message_id: messageId, user_id: user.id, reaction: emoji }).select("message_id,user_id,reaction").single();
      if (error) { setNotice(error.message); return; }
      if (data) setReactions((current) => [...current, data as MessageReaction]);
    }
  }

  const activeTitle = useMemo(() => selected?.title || t.chats, [selected, t.chats]);

  useEffect(() => {
    if (!supabase || !user) return;
    const mediaMessages = messages.filter((message) => ["image", "video", "file", "audio"].includes(message.message_type));
    if (!mediaMessages.length) return;
    let alive = true;
    const loadMediaUrls = async () => {
      const updated = await Promise.all(mediaMessages.map(async (message) => {
        try {
          const meta = JSON.parse(message.body || "{}") as { path?: string; name?: string };
          if (!meta.path) return message;
          const { data } = await supabase.storage.from("chat-media").createSignedUrl(meta.path, 3600);
          return { ...message, attachment_url: data?.signedUrl, attachment_name: meta.name || "Attachment" };
        } catch { return message; }
      }));
      if (alive) setMessages((current) => current.map((item) => updated.find((entry) => entry.id === item.id) || item));
    };
    void loadMediaUrls();
    return () => { alive = false; };
  }, [supabase, user, messages.map((message) => message.id + message.body).join("|")]);

  async function authenticate(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setNotice("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName || email.split("@")[0] } } });
        if (error) throw error;
        if (data.user && !data.session) setNotice("Qeydiyyat tamamlandı. E-poçtunu təsdiqlə, sonra daxil ol.");
        else setNotice("Hesab yaradıldı.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : "Xəta baş verdi."); }
    finally { setBusy(false); }
  }

  async function findPeople(value: string) {
    setSearch(value);
    if (!supabase || !user || value.trim().length < 2) { setPeople([]); return; }
    const { data } = await supabase.from("profiles").select("id,username,display_name,avatar_url,is_online").or("username.ilike.%"+value+"%,display_name.ilike.%"+value+"%").neq("id", user.id).limit(12);
    setPeople((data || []) as Profile[]);
  }

  async function startConversation(person: Profile) {
    if (!supabase || !user) return;
    setBusy(true); setNotice("");
    const { data: existingMemberships } = await supabase.from("conversation_participants").select("conversation_id").eq("user_id", user.id);
    const ids = (existingMemberships || []).map((item: { conversation_id: string }) => item.conversation_id);
    if (ids.length) {
      const { data: shared } = await supabase.from("conversation_participants").select("conversation_id").eq("user_id", person.id).in("conversation_id", ids);
      if (shared?.length) {
        const { data: existing } = await supabase.from("conversations").select("id,title,is_group,updated_at").eq("id", shared[0].conversation_id).eq("is_group", false).maybeSingle();
        if (existing) { setSelected(existing as Conversation); setShowSearch(false); setBusy(false); return; }
      }
    }
    const { data: conversation, error } = await supabase.from("conversations").insert({ is_group: false, created_by: user.id }).select("*").single();
    if (error || !conversation) { setNotice(error?.message || "Söhbət yaradıla bilmədi."); setBusy(false); return; }
    const { error: memberError } = await supabase.from("conversation_participants").insert([{ conversation_id: conversation.id, user_id: user.id, role: "owner" }, { conversation_id: conversation.id, user_id: person.id, role: "member" }]);
    if (memberError) { setNotice(memberError.message); setBusy(false); return; }
    const newConversation = { ...(conversation as Conversation), title: person.display_name || person.username || "Dinogram user" };
    setConversations((current) => [newConversation, ...current]);
    setSelected(newConversation); setShowSearch(false); setPeople([]); setSearch(""); setBusy(false);
  }

  async function sendMedia(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !supabase || !user || !selected) return;
    if (file.size > 20 * 1024 * 1024) { setNotice("Faylın ölçüsü 20 MB-dan çox ola bilməz."); return; }
    const allowed = file.type.startsWith("image/") && ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)
      || file.type.startsWith("video/") && ["video/mp4", "video/webm"].includes(file.type)
      || ["application/pdf", "text/plain", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"].includes(file.type);
    if (!allowed) { setNotice("Yalnız şəkil, MP4/WEBM video, PDF, TXT, DOC və XLS faylları göndərilə bilər."); return; }
    setMediaBusy(true); setNotice("");
    const extension = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() || "bin" : "bin";
    const path = `${selected.id}/${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("chat-media").upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) { setMediaBusy(false); setNotice(uploadError.message); return; }
    const kind = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "file";
    const body = JSON.stringify({ path, name: file.name });
    const { data: message, error: messageError } = await supabase.from("messages").insert({ conversation_id: selected.id, sender_id: user.id, message_type: kind, body }).select("*").single();
    if (messageError || !message) {
      await supabase.storage.from("chat-media").remove([path]);
      setMediaBusy(false); setNotice(messageError?.message || "Fayl göndərilmədi."); return;
    }
    const { error: attachmentError } = await supabase.from("message_attachments").insert({ message_id: message.id, storage_path: path, file_name: file.name, mime_type: file.type, file_size: file.size });
    if (attachmentError) setNotice("Fayl göndərildi, lakin əlavə məlumat saxlanmadı: " + attachmentError.message);
    const { data: signed } = await supabase.storage.from("chat-media").createSignedUrl(path, 3600);
    setMessages((current) => [...current.filter((item) => item.id !== message.id), { ...(message as ChatMessage), attachment_url: signed?.signedUrl, attachment_name: file.name }]);
    setMediaBusy(false); void loadConversations();
  }

  async function toggleVoiceRecording() {
    if (!supabase || !user || !selected) return;
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setNotice("Bu cihazda səs yazısı dəstəklənmir.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) audioChunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (!blob.size) return;
        if (blob.size > 20 * 1024 * 1024) { setNotice("Səs faylı 20 MB-dan böyükdür."); return; }
        setMediaBusy(true);
        const path = `${selected.id}/${user.id}/${crypto.randomUUID()}.webm`;
        const { error: uploadError } = await supabase.storage.from("chat-media").upload(path, blob, { upsert: false, contentType: blob.type || "audio/webm" });
        if (uploadError) { setMediaBusy(false); setNotice(uploadError.message); return; }
        const body = JSON.stringify({ path, name: "Səsli mesaj", mime: blob.type || "audio/webm" });
        const { data: message, error } = await supabase.from("messages").insert({ conversation_id: selected.id, sender_id: user.id, message_type: "audio", body }).select("*").single();
        if (error || !message) {
          await supabase.storage.from("chat-media").remove([path]);
          setMediaBusy(false); setNotice(error?.message || "Səsli mesaj göndərilmədi."); return;
        }
        const { data: signed } = await supabase.storage.from("chat-media").createSignedUrl(path, 3600);
        setMessages((current) => [...current, { ...(message as ChatMessage), attachment_url: signed?.signedUrl, attachment_name: "Səsli mesaj" }]);
        setMediaBusy(false); void loadConversations();
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setNotice("Səs yazılır. Bitirmək üçün mikrofon düyməsinə yenidən toxun.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Mikrofona giriş alınmadı.");
    }
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!supabase || !user || !selected || !body) return;
    if (editingMessage) {
      const { data, error } = await supabase.from("messages").update({ body, edited_at: new Date().toISOString() }).eq("id", editingMessage.id).eq("sender_id", user.id).select("*").single();
      if (error) { setNotice(error.message); return; }
      setMessages((current) => current.map((item) => item.id === editingMessage.id ? data as ChatMessage : item));
      setEditingMessage(null); setDraft(""); setNotice("Mesaj redaktə edildi."); return;
    }
    const { data, error } = await supabase.from("messages").insert({ conversation_id: selected.id, sender_id: user.id, message_type: "text", body, reply_to_id: replyTo?.id || null }).select("*").single();
    if (error) { setDraft(body); setNotice(error.message); return; }
    if (data) setMessages((current) => current.some((item) => item.id === data.id) ? current : [...current, data as ChatMessage]);
    setDraft(""); setReplyTo(null); void loadConversations();
  }

  async function deleteMessage(message: ChatMessage) {
    if (!supabase || !user || message.sender_id !== user.id) return;
    const { error } = await supabase.from("messages").update({ deleted_at: new Date().toISOString(), body: null }).eq("id", message.id).eq("sender_id", user.id);
    if (error) { setNotice(error.message); return; }
    setMessages((current) => current.filter((item) => item.id !== message.id));
  }

  function openProfileEditor() {
    setProfileDisplayName(profile?.display_name || "");
    setProfileUsername(profile?.username || "");
    setProfileBio(profile?.bio || "");
    setProfileLanguage(language);
    setNotice("");
    setProfileEditorOpen(true);
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !user) return;
    const username = profileUsername.trim().toLowerCase();
    if (username && !/^[a-z0-9_]{3,24}$/.test(username)) {
      setNotice(pl.invalid);
      return;
    }
    setProfileSaving(true);
    setNotice("");
    let avatarUrl = profile?.avatar_url || null;
    let uploadedAvatarPath: string | null = null;
    if (avatarFile) {
      const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
      if (!extensions[avatarFile.type] || avatarFile.size > 2 * 1024 * 1024) {
        setProfileSaving(false);
        setNotice("Şəkil JPG, PNG, WEBP və ya GIF olmalı, ölçüsü 2 MB-dan çox olmamalıdır.");
        return;
      }
      uploadedAvatarPath = `${user.id}/${crypto.randomUUID()}.${extensions[avatarFile.type]}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(uploadedAvatarPath, avatarFile, { cacheControl: "3600", upsert: false, contentType: avatarFile.type });
      if (uploadError) {
        setProfileSaving(false);
        setNotice(uploadError.message);
        return;
      }
      avatarUrl = supabase.storage.from("avatars").getPublicUrl(uploadedAvatarPath).data.publicUrl;
    }
    const updates = {
      display_name: profileDisplayName.trim().slice(0, 60) || null,
      username: username || null,
      bio: profileBio.trim().slice(0, 160),
      preferred_language: profileLanguage,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from("profiles").update(updates).eq("id", user.id).select("*").single();
    setProfileSaving(false);
    if (error) {
      if (uploadedAvatarPath) await supabase.storage.from("avatars").remove([uploadedAvatarPath]);
      setNotice(error.code === "23505" ? "Bu istifadəçi adı artıq götürülüb." : error.message);
      return;
    }
    const storagePrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/`;
    const previousAvatarPath = profile?.avatar_url?.startsWith(storagePrefix) ? decodeURIComponent(profile.avatar_url.slice(storagePrefix.length)) : null;
    if (previousAvatarPath && previousAvatarPath.startsWith(`${user.id}/`) && previousAvatarPath !== uploadedAvatarPath) {
      await supabase.storage.from("avatars").remove([previousAvatarPath]);
    }
    setAvatarFile(null);
    setProfile(data as Profile);
    setLanguage(profileLanguage);
    setProfileEditorOpen(false);
    setNotice(profileLabels[profileLanguage].saved);
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setUser(null);
    setProfile(null);
    setConversations([]);
    setSelected(null);
    setMessages([]);
  }

  if (!supabase) return <main className="setup-screen"><div className="setup-card"><div className="brand-mark">🦕</div><h1>Dinogram</h1><h2>{t.setup}</h2><p>{t.setupSub}</p><code>NEXT_PUBLIC_SUPABASE_URL</code><code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code></div></main>;

  if (!user) return (
    <main className="auth-screen" dir={rtl ? "rtl" : "ltr"}>
      <div className="auth-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="dino">🦕</div><div className="art-caption"><strong>Dinogram</strong><span>{t.subtitle}</span></div></div>
      <section className="auth-panel">
        <div className="language-picker">{languages.map((item) => <button key={item.code} className={language === item.code ? "lang active" : "lang"} onClick={() => setLanguage(item.code as Language)} title={item.title}>{item.label}</button>)}</div>
        <div className="auth-content"><div className="mini-brand"><span className="mini-dino" aria-label="Dinogram">🦕</span><span>Dinogram</span></div><p className="eyebrow">YOUR WORLD, CONNECTED</p><h1>{t.welcome}</h1><p className="muted">{t.subtitle}</p>
          <form onSubmit={authenticate} className="auth-form">
            {mode === "signup" && <label>{t.name}<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Dinogram" autoComplete="name"/></label>}
            <label>{t.email}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="name@example.com"/></label>
            <label>{t.password}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="••••••••"/></label>
            <button className="primary-button" disabled={busy}>{busy ? t.loading : mode === "login" ? t.login : t.signup}</button>
          </form>
          {notice && <p className="notice">{notice}</p>}
          <button className="switch-mode" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setNotice(""); }}>{mode === "login" ? t.switchUp : t.switchIn}</button>
          <div className="auth-foot">PRIVATE CONVERSATIONS · ONE WORLD</div>
        </div>
      </section>
    </main>
  );

  const selectedOther = selected?.title || "Dinogram user";

  return (
    <main className="messenger" dir={rtl ? "rtl" : "ltr"}>
      <aside className={selected ? "sidebar mobile-hidden" : "sidebar"}>
        <header className="side-header"><div className="brand-lockup"><span className="brand-small" aria-label="Dinogram">🦕</span><span>Dinogram</span></div><div className="side-actions"><button title={t.newChat} onClick={() => setShowSearch(!showSearch)}>＋</button><button title={t.logout} onClick={signOut}>↗</button></div></header>
        <button type="button" className="side-profile profile-open" onClick={openProfileEditor} aria-label={pl.edit}><div className="avatar">{profile?.avatar_url ? <Image src={profile.avatar_url} alt="Profile" width={42} height={42} unoptimized className="avatar-image" /> : initials(profile)}</div><div className="profile-copy"><strong>{profile?.display_name || user.email}</strong><span>@{profile?.username || "dinogram_user"}</span></div><span className="online-dot"/><span className="profile-edit-hint">✎</span></button>
        <div className="sidebar-title">{t.chats}<span>{conversations.length}</span></div>
        <div className={showSearch || search ? "search-panel open" : "search-panel"}><div className="search-input-wrap"><span>⌕</span><input value={search} onFocus={() => setShowSearch(true)} onChange={(e) => void findPeople(e.target.value)} placeholder={t.search}/><button type="button" onClick={() => { setSearch(""); setPeople([]); setShowSearch(false); }}>×</button></div>{(showSearch || search) && <div className="search-results">{people.map((person) => <button className="person-result" key={person.id} onClick={() => void startConversation(person)}><span className="avatar small">{initials(person)}</span><span><b>{person.display_name || person.username}</b><small>@{person.username || "user"}</small></span><span className="result-arrow">›</span></button>)}{search.length > 1 && people.length === 0 && <small className="no-results">{t.noUser}</small>}</div>}</div>
        <div className="chat-list">{conversations.map((chat) => <button key={chat.id} className={selected?.id === chat.id ? "chat-row active" : "chat-row"} onClick={() => { setMessages([]); setSelected(chat); }}><span className="avatar">{initials({ display_name: chat.title || "D" })}</span><span className="chat-row-copy"><b>{chat.title || "Private conversation"}</b><small>{new Date(chat.updated_at).toLocaleDateString()}</small></span><span className="chat-arrow">›</span></button>)}{conversations.length === 0 && <div className="empty-sidebar"><div className="empty-icon">✳</div><b>{t.empty}</b><p>{t.emptySub}</p><button onClick={() => setShowSearch(true)}>{t.newChat}</button></div>}</div>
        <footer className="side-footer"><div className="language-picker compact">{languages.map((item) => <button key={item.code} className={language === item.code ? "lang active" : "lang"} onClick={() => setLanguage(item.code as Language)}>{item.label}</button>)}</div><span>Dinogram · 0.1</span></footer>
      </aside>
      <section className={selected ? "chat-area" : "chat-area chat-empty"}>
        {selected ? <>
          <header className="chat-header"><button className="back-button" onClick={() => { setMessages([]); setSelected(null); }}>{t.back}</button><div className="avatar header-avatar">{initials({ display_name: selectedOther })}</div><div className="header-copy"><strong>{activeTitle}</strong><span><i/> {t.online}</span></div><div className="call-actions"><button title="Voice call" onClick={() => setNotice("Səsli zəng funksiyası növbəti mərhələdə əlavə olunacaq.")}>⌕</button><button title="Video call" onClick={() => setNotice("Video zəng funksiyası növbəti mərhələdə əlavə olunacaq.")}>▣</button></div></header>
          <div className="message-wall"><div className="wall-date">DINOGRAM · PRIVATE CHAT</div>{messages.map((message) => <div key={message.id} className={message.sender_id === user.id ? "message-line own" : "message-line"}><div className="bubble">{message.reply_to_id && <div className="reply-preview">{messages.find((item) => item.id === message.reply_to_id)?.body || "Cavablandırılan mesaj"}</div>}{["image", "video", "file", "audio"].includes(message.message_type) ? <div className="message-attachment">{message.message_type === "image" && message.attachment_url ? <a href={message.attachment_url} target="_blank" rel="noreferrer"><img src={message.attachment_url} alt={message.attachment_name || "Shared image"} /></a> : message.message_type === "video" && message.attachment_url ? <video src={message.attachment_url} controls playsInline /> : message.message_type === "audio" && message.attachment_url ? <audio src={message.attachment_url} controls preload="metadata" /> : null}<a className="attachment-download" href={message.attachment_url || "#"} target="_blank" rel="noreferrer" download={message.attachment_name}>{message.attachment_name || "Fayl yüklənir..."}</a></div> : message.body}<time>{new Date(message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{message.sender_id === user.id ? "  ✓" : ""}</time><div className="message-reactions">{["👍","❤️","😂","🔥"].map((emoji) => { const matches = reactions.filter((item) => item.message_id === message.id && item.reaction === emoji); return <button key={emoji} type="button" className={matches.some((item) => item.user_id === user.id) ? "reaction-chip selected" : "reaction-chip"} onClick={() => void toggleReaction(message.id, emoji)} aria-label={"React "+emoji}>{emoji}{matches.length > 0 && <small>{matches.length}</small>}</button>; })}</div></div><div className="message-actions"><button type="button" onClick={() => { setReplyTo(message); setEditingMessage(null); }}>↩ Cavabla</button>{message.sender_id === user.id && <><button type="button" onClick={() => { setEditingMessage(message); setReplyTo(null); setDraft(message.body || ""); }}>Redaktə et</button><button type="button" onClick={() => { if (window.confirm("Bu mesajı silmək istəyirsən?")) void deleteMessage(message); }}>Sil</button></>}</div></div>)}{messages.length === 0 && <div className="first-message"><span>✳</span><b>Say hello!</b><small>Your conversation starts here.</small></div>}</div>
          {notice && <div className="inline-notice">{notice}<button onClick={() => setNotice("")}>×</button></div>}
          {(replyTo || editingMessage) && <div className="composer-context"><span>{editingMessage ? "Mesaj redaktə olunur" : "Cavab yazılır"}: {(editingMessage || replyTo)?.body}</span><button type="button" onClick={() => { setReplyTo(null); setEditingMessage(null); setDraft(""); }}>×</button></div>}<form className="composer" onSubmit={sendMessage}><label className="composer-tool attach-label" title="Şəkil, video və ya sənəd əlavə et">＋<input key={mediaInputKey} type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf,text/plain,.doc,.docx,.xls,.xlsx" onChange={sendMedia} disabled={mediaBusy} /></label><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={mediaBusy ? "Fayl göndərilir..." : t.message}/><button type="button" className={recording ? "composer-tool mic recording" : "composer-tool mic"} title={recording ? "Səs yazısını bitir" : "Səsli mesaj yaz"} onClick={() => void toggleVoiceRecording()} disabled={mediaBusy}>{recording ? "■" : "🎙"}</button><button type="button" className="composer-tool emoji" title="Emoji" onClick={() => setDraft((value) => value + " 😊")}>☺</button><button className="send-button" disabled={!draft.trim()} aria-label={t.send}>➤</button></form>
        </> : <div className="welcome-empty"><div className="welcome-emblem">🦕</div><h1>Dinogram</h1><p>{t.select}</p><button onClick={() => setShowSearch(true)}>＋ {t.newChat}</button><div className="wall-decoration">✳　✧　❋　✦　✳</div></div>}
      </section>
      {profileEditorOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProfileEditorOpen(false); }}>
        <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title" dir={rtl ? "rtl" : "ltr"}>
          <div className="profile-modal-heading"><div><span className="eyebrow">DINOGRAM</span><h2 id="profile-modal-title">{pl.edit}</h2></div><button type="button" onClick={() => setProfileEditorOpen(false)} aria-label="Close">×</button></div>
          <form onSubmit={saveProfile} className="profile-form">
            <div className="avatar-upload-row"><div className="avatar avatar-preview">{profile?.avatar_url ? <Image src={profile.avatar_url} alt="Current profile photo" width={56} height={56} unoptimized className="avatar-image" /> : initials(profile)}</div><label className="avatar-file-label">Profil şəkli<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => setAvatarFile(event.target.files?.[0] || null)} /></label><small>JPG, PNG, WEBP, GIF · 2 MB</small></div>
            <label>{pl.display}<input value={profileDisplayName} onChange={(event) => setProfileDisplayName(event.target.value)} maxLength={60} placeholder={user.email || "Dinogram user"} /></label>
            <label>{pl.username}<div className="username-input"><span>@</span><input value={profileUsername} onChange={(event) => setProfileUsername(event.target.value.replace(/^@/, ""))} maxLength={24} autoCapitalize="none" autoCorrect="off" placeholder="username" /></div><small>3–24 · a–z, 0–9, _</small></label>
            <label>{pl.bio}<textarea value={profileBio} onChange={(event) => setProfileBio(event.target.value)} maxLength={160} rows={3} placeholder={pl.bio} /></label>
            <label>{pl.language}<select value={profileLanguage} onChange={(event) => setProfileLanguage(event.target.value as Language)}>{languages.map((item) => <option key={item.code} value={item.code}>{item.title}</option>)}</select></label>
            {notice && <p className="notice">{notice}</p>}
            <div className="profile-form-actions"><button type="button" className="secondary-button" onClick={() => setProfileEditorOpen(false)}>{pl.cancel}</button><button className="primary-button" disabled={profileSaving}>{profileSaving ? t.loading : pl.save}</button></div>
          </form>
        </section>
      </div>}
    </main>
  );
}
