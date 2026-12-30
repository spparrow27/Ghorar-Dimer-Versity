# ঘোড়ার ডিমের ভার্সিটি — আলাদা অ্যাডমিন প্যানেল (Standalone Admin Site)

এই ফোল্ডারটি (`admin-site`) একটি সম্পূর্ণ আলাদা ওয়েবসাইট। মূল পাবলিক ওয়েবসাইটে অ্যাডমিন প্যানেলের কোনো বাটন, লিংক বা কোড রাখা হয়নি।

এটি মূল ওয়েবসাইটের ঠিক একই Firebase প্রজেক্ট (`independent-sylph-b6t0w`) এবং একই Firestore ডাটাবেসের (`ai-studio-c873abdb-4826-48ec-923e-a7c65006986e`) সাথে যুক্ত।

## লোকালি চালানোর নিয়ম
```bash
cd admin-site
npm install
npm run dev
```

## Netlify বা Vercel-এ লাইভ করার নিয়ম
1. শুধু `admin-site` ফোল্ডারটি আলাদা একটি প্রাইভেট GitHub রিপোজিটরিতে পুশ করুন (অথবা মূল রিপোজিটরি যুক্ত করে **Base directory / Root Directory** হিসেবে `admin-site` দিন)।
2. **Build command**: `npm run build`
3. **Publish / Output directory**: `dist`
4. `netlify.toml` এবং `vercel.json` আগে থেকেই দেওয়া আছে।
5. **গুরুত্বপূর্ণ:** আপনার Netlify বা Vercel সাইটটি লাইভ হওয়ার পর **Firebase Console → Authentication → Settings → Authorized domains**-এ গিয়ে অ্যাডমিন সাইটের ডোমেইনটি (যেমন `your-admin.netlify.app` বা `your-admin.vercel.app`) এবং মূল সাইটের ডোমেইনটি যোগ করে নিন। তা না হলে Google লগইন কাজ করবে না।

## লগইন অ্যাক্সেস (ইউজারনেম/ইমেইল + পাসওয়ার্ড)
শুধুমাত্র ভেরিফায়েড অ্যাডমিন ইমেইল **`shadow.spinner07@gmail.com`** দিয়ে লগইন করলেই ডাটা দেখা ও ম্যানেজ করা যাবে। অন্য কেউ লগইন করলে `Access Denied` দেখাবে এবং Firestore Security Rulesও তাদের ব্লক করবে।

### Firebase Console-এ Email/Password চালু করার নিয়ম
1. **Firebase Console** (`independent-sylph-b6t0w`) → **Authentication** → **Sign-in method**-এ যান।
2. **Add new provider** → **Email/Password** চালু করে **Save** করুন।
3. **Authentication → Users**-এ গিয়ে অথবা অ্যাডমিন প্যানেলে Google দিয়ে প্রথমবার লগইন করে **সাইট সেটিংস → অ্যাডমিন পাসওয়ার্ড সেট করুন** অংশ থেকে নিজের পাসওয়ার্ড সেট করুন। এরপর থেকে সরাসরি ইমেইল ও পাসওয়ার্ড দিয়েই লগইন করতে পারবেন।
