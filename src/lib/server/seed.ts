import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "@/lib/server/password";

export const DEMO_PASSWORD = "Demo@12345";
export const DEFAULT_ADMIN_EMAIL = "admin@wastetrace.local";

export const demoAccounts = [
  { role: "admin", email: DEFAULT_ADMIN_EMAIL, label: "مدير النظام" },
  { role: "citizen", email: "citizen@demo.local", label: "مواطن" },
  { role: "authority", email: "authority@demo.local", label: "جهة مختصة" },
  { role: "center", email: "center@demo.local", label: "مركز تدوير" },
] as const;

/** Whether the demo accounts exist (seeded) and may be advertised on the login page. */
export function demoEnabled(): boolean {
  return process.env.WT_SEED_DEMO !== "false";
}

function daysAgo(days: number, hours = 0): string {
  return new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString();
}

/**
 * Creates the admin account (and, unless WT_SEED_DEMO=false, demo accounts and sample
 * reports) the first time the database is opened.
 */
export function seedDatabase(db: DatabaseSync) {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number };
  if (count > 0) return;

  const adminPassword = process.env.WT_ADMIN_PASSWORD || DEMO_PASSWORD;
  const adminEmail = process.env.WT_ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL;

  db.exec("BEGIN");
  try {
    const insertUser = db.prepare(
      "INSERT INTO users (name, email, phone, password_hash, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    const addUser = (
      name: string,
      email: string,
      role: string,
      status = "active",
      phone: string | null = null,
      createdAt = daysAgo(40),
      password = DEMO_PASSWORD,
    ) => Number(insertUser.run(name, email, phone, hashPassword(password, email), role, status, createdAt).lastInsertRowid);

    const adminId = addUser("مدير المنصة", adminEmail, "admin", "active", null, daysAgo(60), adminPassword);

    if (!demoEnabled()) {
      db.exec("COMMIT");
      return;
    }

    const citizenId = addUser("سارة أحمد", "citizen@demo.local", "citizen", "active", "+20 100 000 0001");
    const citizen2Id = addUser("محمود علي", "mahmoud@demo.local", "citizen", "active", null, daysAgo(25));
    const authorityId = addUser("م. أحمد منصور", "authority@demo.local", "authority", "active", "+20 100 000 0002");
    const centerUserId = addUser("مركز المسار الأخضر", "center@demo.local", "center", "active", "+20 100 000 0003");
    const center2UserId = addUser("دورة للمعادن والإلكترونيات", "center2@demo.local", "center", "active");
    const pendingCenterUserId = addUser(
      "شركة إعادة الحياة",
      "pending-center@demo.local",
      "center",
      "pending",
      null,
      daysAgo(1),
    );
    addUser("هيئة نظافة حلوان", "pending-authority@demo.local", "authority", "pending", null, daysAgo(2));
    const citizen3Id = addUser("نور حسن", "nour@demo.local", "citizen", "active", "+20 111 000 0004", daysAgo(30));
    const citizen4Id = addUser("يوسف إبراهيم", "youssef@demo.local", "citizen", "active", null, daysAgo(18));
    addUser("حساب موقوف", "suspended@demo.local", "citizen", "suspended", null, daysAgo(33));
    const center3UserId = addUser("مركز الدقي للورق والبلاستيك", "center3@demo.local", "center", "active", null, daysAgo(28));

    const insertCenter = db.prepare(
      "INSERT INTO centers (user_id, name, materials, radius_km, lat, lng, address, verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    const centerId = Number(
      insertCenter.run(
        centerUserId,
        "مركز المسار الأخضر",
        "plastic,paper,glass",
        10,
        30.062,
        31.34,
        "مدينة نصر — المنطقة الصناعية",
        1,
        daysAgo(40),
      ).lastInsertRowid,
    );
    const center2Id = Number(
      insertCenter.run(
        center2UserId,
        "دورة للمعادن والإلكترونيات",
        "metal,electronic,plastic",
        12,
        29.97,
        31.265,
        "المعادي — طريق الأوتوستراد",
        1,
        daysAgo(35),
      ).lastInsertRowid,
    );
    insertCenter.run(pendingCenterUserId, "شركة إعادة الحياة", "paper", 6, 30.131, 31.329, "عين شمس", 0, daysAgo(1));
    const center3Id = Number(
      insertCenter.run(
        center3UserId,
        "مركز الدقي للورق والبلاستيك",
        "paper,plastic",
        8,
        30.038,
        31.212,
        "الدقي — شارع التحرير",
        1,
        daysAgo(28),
      ).lastInsertRowid,
    );

    const insertReport = db.prepare(
      `INSERT INTO reports (kind, title, description, waste_type, quantity_kg, quantity_source, measurement_note,
        lat, lng, area, address, status, reporter_id, center_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const setCode = db.prepare("UPDATE reports SET code = ? WHERE id = ?");
    const insertEvent = db.prepare(
      "INSERT INTO report_events (report_id, actor_id, action, from_status, to_status, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    const insertReceipt = db.prepare(
      "INSERT INTO receipts (report_id, center_id, quantity_kg, measured, note, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );

    type Step = { action: string; actor: number; to: string; note?: string; daysAgo: number };
    type SeedReport = {
      kind: "citizen" | "field";
      title: string;
      description: string;
      type: string;
      kg: number | null;
      source?: "estimate" | "measured";
      note?: string;
      lat: number;
      lng: number;
      area: string;
      address: string;
      reporter: number;
      center?: number;
      created: number;
      steps: Step[];
      receipt?: { kg: number; daysAgo: number };
    };

    const reports: SeedReport[] = [
      {
        kind: "citizen",
        title: "تراكم عبوات بلاستيكية",
        description: "كمية كبيرة من زجاجات المياه البلاستيكية بجوار سور الحديقة.",
        type: "plastic",
        kg: 120,
        lat: 30.0585,
        lng: 31.3275,
        area: "مدينة نصر",
        address: "شارع عباس العقاد بجوار الحديقة",
        reporter: citizenId,
        created: 2,
        steps: [{ action: "approve", actor: authorityId, to: "approved", daysAgo: 1 }],
      },
      {
        kind: "citizen",
        title: "ورق وكرتون بجوار المدرسة",
        description: "كراتين مطوية متروكة أمام بوابة المدرسة منذ يومين.",
        type: "paper",
        kg: 60,
        lat: 30.0905,
        lng: 31.3195,
        area: "مصر الجديدة",
        address: "شارع النزهة أمام المدرسة الإعدادية",
        reporter: citizenId,
        created: 1,
        steps: [],
      },
      {
        kind: "citizen",
        title: "أكياس بلاستيك على الرصيف",
        description: "أكياس متناثرة على امتداد الرصيف.",
        type: "plastic",
        kg: 35,
        lat: 29.9625,
        lng: 31.2555,
        area: "المعادي",
        address: "شارع 9",
        reporter: citizenId,
        center: center2Id,
        created: 12,
        steps: [
          { action: "approve", actor: authorityId, to: "approved", daysAgo: 11 },
          { action: "accept", actor: center2UserId, to: "matched", daysAgo: 10 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 9 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 8 },
        ],
      },
      {
        kind: "citizen",
        title: "مخلفات عضوية خلف السوق",
        description: "بقايا خضروات وفاكهة خلف سوق الخضار.",
        type: "organic",
        kg: 200,
        lat: 30.0465,
        lng: 31.2405,
        area: "وسط البلد",
        address: "خلف سوق باب اللوق",
        reporter: citizenId,
        created: 20,
        steps: [
          { action: "approve", actor: adminId, to: "approved", daysAgo: 19 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 18 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 17 },
          { action: "close", actor: authorityId, to: "closed", daysAgo: 17 },
        ],
      },
      {
        kind: "citizen",
        title: "زجاجات زجاجية مكسورة",
        description: "زجاج مكسور بالقرب من مدخل العمارة — خطر على المارة.",
        type: "glass",
        kg: 40,
        lat: 30.0555,
        lng: 31.345,
        area: "مدينة نصر",
        address: "الحي العاشر",
        reporter: citizen2Id,
        created: 4,
        steps: [{ action: "approve", actor: adminId, to: "approved", daysAgo: 3 }],
      },
      {
        kind: "citizen",
        title: "أجهزة إلكترونية قديمة",
        description: "شاشات وأجهزة كمبيوتر قديمة متروكة في الشارع.",
        type: "electronic",
        kg: 90,
        lat: 29.9585,
        lng: 31.272,
        area: "المعادي",
        address: "دجلة — شارع 250",
        reporter: citizen2Id,
        created: 3,
        steps: [{ action: "approve", actor: authorityId, to: "approved", daysAgo: 2 }],
      },
      {
        kind: "citizen",
        title: "مخلفات بناء على جانب الطريق",
        description: "ردم ومخلفات هدم على جانب الطريق تعيق المرور.",
        type: "construction",
        kg: 1500,
        lat: 30.017,
        lng: 31.306,
        area: "المقطم",
        address: "شارع 9 — المقطم",
        reporter: citizen2Id,
        created: 6,
        steps: [
          {
            action: "reject",
            actor: authorityId,
            to: "rejected",
            note: "الموقع ضمن مشروع إنشاءات مرخص وتتولى الشركة المنفذة رفع المخلفات.",
            daysAgo: 5,
          },
        ],
      },
      {
        kind: "citizen",
        title: "علب معدنية مجمعة",
        description: "علب مشروبات معدنية مجمعة في أكياس كبيرة.",
        type: "metal",
        kg: 25,
        lat: 30.0875,
        lng: 31.2455,
        area: "شبرا",
        address: "شارع شبرا الرئيسي",
        reporter: citizenId,
        created: 0,
        steps: [],
      },
      {
        kind: "field",
        title: "تقرير ميداني — نقطة تجميع السوق",
        description: "نقطة تجميع ممتلئة تحتاج جمعًا عاجلًا.",
        type: "plastic",
        kg: 850,
        source: "measured",
        note: "ميزان سيارة الجمع رقم 4",
        lat: 30.0645,
        lng: 31.336,
        area: "مدينة نصر",
        address: "سوق السيارات",
        reporter: authorityId,
        center: centerId,
        created: 9,
        steps: [
          { action: "accept", actor: centerUserId, to: "matched", daysAgo: 8 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 7 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 7 },
          { action: "receive", actor: centerUserId, to: "closed", daysAgo: 6 },
        ],
        receipt: { kg: 810, daysAgo: 6 },
      },
      {
        kind: "field",
        title: "تقرير ميداني — كرتون مموج من المحلات",
        description: "كرتون مموج من محلات الشارع التجاري.",
        type: "paper",
        kg: 420,
        source: "estimate",
        lat: 30.0935,
        lng: 31.329,
        area: "مصر الجديدة",
        address: "شارع الحجاز",
        reporter: authorityId,
        center: centerId,
        created: 3,
        steps: [
          { action: "accept", actor: centerUserId, to: "matched", daysAgo: 2 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 1 },
        ],
      },
      {
        kind: "field",
        title: "تقرير ميداني — مخلفات خضراء من الحدائق",
        description: "قص أشجار وحشائش من الحديقة العامة.",
        type: "organic",
        kg: 640,
        source: "measured",
        note: "ميزان الحي",
        lat: 30.061,
        lng: 31.2195,
        area: "الزمالك",
        address: "حديقة الأسماك",
        reporter: authorityId,
        created: 15,
        steps: [
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 14 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 14 },
          { action: "close", actor: authorityId, to: "closed", daysAgo: 13 },
        ],
      },
      {
        kind: "field",
        title: "تقرير ميداني — زجاج شفاف من المطاعم",
        description: "زجاجات زجاجية من مطاعم المنطقة.",
        type: "glass",
        kg: 300,
        source: "estimate",
        lat: 30.0715,
        lng: 31.3125,
        area: "مصر الجديدة",
        address: "ميدان الحجاز",
        reporter: authorityId,
        created: 1,
        steps: [],
      },
      {
        kind: "field",
        title: "تقرير ميداني — خردة معدنية",
        description: "خردة حديد وألومنيوم من ورشة مغلقة.",
        type: "metal",
        kg: 520,
        source: "measured",
        note: "ميزان المركز",
        lat: 29.9655,
        lng: 31.26,
        area: "المعادي",
        address: "المعادي الجديدة",
        reporter: authorityId,
        center: center2Id,
        created: 18,
        steps: [
          { action: "accept", actor: center2UserId, to: "matched", daysAgo: 17 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 16 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 16 },
          { action: "receive", actor: center2UserId, to: "closed", daysAgo: 15 },
        ],
        receipt: { kg: 505, daysAgo: 15 },
      },
      {
        kind: "citizen",
        title: "بلاستيك HDPE من مصنع صغير",
        description: "جراكن بلاستيكية فارغة متروكة.",
        type: "plastic",
        kg: 620,
        lat: 30.0705,
        lng: 31.355,
        area: "مدينة نصر",
        address: "المنطقة الثامنة",
        reporter: citizen2Id,
        created: 26,
        center: centerId,
        steps: [
          { action: "approve", actor: adminId, to: "approved", daysAgo: 25 },
          { action: "accept", actor: centerUserId, to: "matched", daysAgo: 24 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 23 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 23 },
          { action: "receive", actor: centerUserId, to: "closed", daysAgo: 22 },
        ],
        receipt: { kg: 590, daysAgo: 22 },
      },
      // ——— Extra demo data: every status, every role, spread over the last 30 days ———
      {
        kind: "citizen",
        title: "صناديق كرتون أمام المول",
        description: "صناديق كرتون فارغة متكدسة أمام المدخل الخلفي للمول.",
        type: "paper",
        kg: 150,
        lat: 30.0655,
        lng: 31.3455,
        area: "مدينة نصر",
        address: "طريق النصر — خلف سيتي ستارز",
        reporter: citizen3Id,
        created: 2,
        steps: [{ action: "approve", actor: authorityId, to: "approved", daysAgo: 1 }],
      },
      {
        kind: "citizen",
        title: "زجاجات بلاستيك في الجزيرة الوسطى",
        description: "زجاجات وعبوات ملقاة في الجزيرة الوسطى للطريق.",
        type: "plastic",
        kg: 70,
        lat: 30.0865,
        lng: 31.334,
        area: "مصر الجديدة",
        address: "شارع الثورة",
        reporter: citizen4Id,
        created: 1,
        steps: [{ action: "approve", actor: adminId, to: "approved", daysAgo: 0 }],
      },
      {
        kind: "citizen",
        title: "صفيح وعلب ألومنيوم بجوار ورشة",
        description: "مخلفات معدنية خفيفة بجوار ورشة سيارات.",
        type: "metal",
        kg: 110,
        lat: 29.9605,
        lng: 31.2585,
        area: "المعادي",
        address: "شارع 77",
        reporter: citizen3Id,
        created: 5,
        steps: [{ action: "approve", actor: authorityId, to: "approved", daysAgo: 4 }],
      },
      {
        kind: "citizen",
        title: "جرائد ومجلات قديمة",
        description: "رزم جرائد قديمة بجانب كشك مغلق.",
        type: "paper",
        kg: 80,
        lat: 30.0395,
        lng: 31.2105,
        area: "الدقي",
        address: "شارع مصدق",
        reporter: citizen4Id,
        created: 3,
        steps: [{ action: "approve", actor: authorityId, to: "approved", daysAgo: 2 }],
      },
      {
        kind: "citizen",
        title: "تكدس قمامة منزلية مختلطة",
        description: "أكياس قمامة منزلية لم تُرفع منذ ثلاثة أيام.",
        type: "other",
        kg: 300,
        lat: 30.0765,
        lng: 31.2075,
        area: "إمبابة",
        address: "شارع الوحدة",
        reporter: citizen3Id,
        created: 0,
        steps: [],
      },
      {
        kind: "citizen",
        title: "بقايا أثاث خشبي",
        description: "كراسي ودواليب خشبية مكسورة على الرصيف.",
        type: "other",
        kg: 180,
        lat: 30.0125,
        lng: 31.2085,
        area: "الهرم",
        address: "شارع الهرم — محطة المساحة",
        reporter: citizen4Id,
        created: 1,
        steps: [],
      },
      {
        kind: "citizen",
        title: "مخلفات مطعم عضوية",
        description: "بقايا طعام في أكياس مفتوحة خلف مطعم.",
        type: "organic",
        kg: 95,
        lat: 30.0555,
        lng: 31.2005,
        area: "المهندسين",
        address: "شارع شهاب",
        reporter: citizenId,
        created: 0,
        steps: [],
      },
      {
        kind: "citizen",
        title: "بطاريات وأسلاك كهربائية",
        description: "بطاريات قديمة وأسلاك متروكة قرب محل صيانة.",
        type: "electronic",
        kg: 45,
        lat: 29.9665,
        lng: 31.2775,
        area: "المعادي",
        address: "زهراء المعادي",
        reporter: citizen3Id,
        center: center2Id,
        created: 7,
        steps: [
          { action: "approve", actor: authorityId, to: "approved", daysAgo: 6 },
          { action: "accept", actor: center2UserId, to: "matched", daysAgo: 5 },
        ],
      },
      {
        kind: "citizen",
        title: "عبوات زيت بلاستيكية",
        description: "جراكن زيت فارغة بجوار محطة الوقود.",
        type: "plastic",
        kg: 140,
        lat: 30.0505,
        lng: 31.3385,
        area: "مدينة نصر",
        address: "شارع مكرم عبيد",
        reporter: citizen4Id,
        center: centerId,
        created: 6,
        steps: [
          { action: "approve", actor: adminId, to: "approved", daysAgo: 5 },
          { action: "accept", actor: centerUserId, to: "matched", daysAgo: 4 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 3 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 2 },
        ],
      },
      {
        kind: "citizen",
        title: "كرتون من سوق الجملة",
        description: "كميات كرتون كبيرة بعد تفريغ البضائع.",
        type: "paper",
        kg: 260,
        lat: 30.0425,
        lng: 31.2175,
        area: "الدقي",
        address: "سوق الدقي",
        reporter: citizen3Id,
        center: center3Id,
        created: 10,
        steps: [
          { action: "approve", actor: authorityId, to: "approved", daysAgo: 9 },
          { action: "accept", actor: center3UserId, to: "matched", daysAgo: 8 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 7 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 7 },
          { action: "receive", actor: center3UserId, to: "closed", daysAgo: 6 },
        ],
        receipt: { kg: 245, daysAgo: 6 },
      },
      {
        kind: "citizen",
        title: "مخلفات حدائق مقصوصة",
        description: "فروع أشجار مقصوصة على جانب الشارع.",
        type: "organic",
        kg: 400,
        lat: 30.0285,
        lng: 31.4705,
        area: "التجمع الخامس",
        address: "شارع التسعين الشمالي",
        reporter: citizen4Id,
        created: 8,
        steps: [
          { action: "approve", actor: authorityId, to: "approved", daysAgo: 7 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 6 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 6 },
          { action: "close", actor: authorityId, to: "closed", daysAgo: 5 },
        ],
      },
      {
        kind: "citizen",
        title: "بلاغ مكرر — عبوات بلاستيكية",
        description: "نفس الموقع المبلغ عنه سابقًا.",
        type: "plastic",
        kg: 50,
        lat: 30.0587,
        lng: 31.3278,
        area: "مدينة نصر",
        address: "شارع عباس العقاد",
        reporter: citizen3Id,
        created: 2,
        steps: [
          {
            action: "reject",
            actor: authorityId,
            to: "rejected",
            note: "بلاغ مكرر للبلاغ WT-2001 الجاري معالجته.",
            daysAgo: 1,
          },
        ],
      },
      {
        kind: "citizen",
        title: "زجاج نوافذ مكسور",
        description: "ألواح زجاج مكسورة من محل تحت الترميم.",
        type: "glass",
        kg: 65,
        lat: 30.0735,
        lng: 31.2855,
        area: "العباسية",
        address: "ميدان العباسية",
        reporter: citizenId,
        created: 14,
        steps: [
          { action: "approve", actor: authorityId, to: "approved", daysAgo: 13 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 12 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 12 },
        ],
      },
      {
        kind: "field",
        title: "تقرير ميداني — حاويات حلوان",
        description: "حاويات ممتلئة في المنطقة الصناعية بحلوان.",
        type: "plastic",
        kg: 950,
        source: "measured",
        note: "ميزان سيارة الجمع رقم 2",
        lat: 29.8505,
        lng: 31.3345,
        area: "حلوان",
        address: "المنطقة الصناعية",
        reporter: authorityId,
        created: 4,
        steps: [{ action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 3 }],
      },
      {
        kind: "field",
        title: "تقرير ميداني — ورق مكاتب حكومية",
        description: "أرشيف ورقي مُعد للإتلاف وإعادة التدوير.",
        type: "paper",
        kg: 700,
        source: "measured",
        note: "ميزان المبنى",
        lat: 30.0445,
        lng: 31.2365,
        area: "وسط البلد",
        address: "شارع القصر العيني",
        reporter: authorityId,
        created: 0,
        steps: [],
      },
      {
        kind: "field",
        title: "تقرير ميداني — معادن من ورش العباسية",
        description: "قطع حديد وصاج من الورش.",
        type: "metal",
        kg: 380,
        source: "estimate",
        lat: 30.0715,
        lng: 31.2835,
        area: "العباسية",
        address: "شارع الجيش",
        reporter: authorityId,
        center: center2Id,
        created: 5,
        steps: [{ action: "accept", actor: center2UserId, to: "matched", daysAgo: 4 }],
      },
      {
        kind: "field",
        title: "تقرير ميداني — بلاستيك مصانع العبور",
        description: "مخلفات تغليف بلاستيكية من المصانع.",
        type: "plastic",
        kg: 1200,
        source: "measured",
        note: "ميزان بسكول المصنع",
        lat: 30.0335,
        lng: 31.2125,
        area: "الدقي",
        address: "شارع التحرير",
        reporter: authorityId,
        center: center3Id,
        created: 21,
        steps: [
          { action: "accept", actor: center3UserId, to: "matched", daysAgo: 20 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 19 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 19 },
          { action: "receive", actor: center3UserId, to: "closed", daysAgo: 18 },
        ],
        receipt: { kg: 1180, daysAgo: 18 },
      },
      {
        kind: "field",
        title: "تقرير ميداني — زجاج من الفنادق",
        description: "زجاجات من فنادق الزمالك.",
        type: "glass",
        kg: 280,
        source: "measured",
        note: "ميزان سيارة الجمع رقم 1",
        lat: 30.0655,
        lng: 31.3285,
        area: "مدينة نصر",
        address: "شارع الطيران",
        reporter: authorityId,
        center: centerId,
        created: 11,
        steps: [
          { action: "accept", actor: centerUserId, to: "matched", daysAgo: 10 },
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 9 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 9 },
          { action: "receive", actor: centerUserId, to: "closed", daysAgo: 8 },
        ],
        receipt: { kg: 270, daysAgo: 8 },
      },
      {
        kind: "field",
        title: "تقرير ميداني — مخلفات بناء المقطم",
        description: "ردم متراكم على طريق الأوتوستراد.",
        type: "construction",
        kg: 3200,
        source: "estimate",
        lat: 30.0105,
        lng: 31.2955,
        area: "المقطم",
        address: "طريق الأوتوستراد",
        reporter: authorityId,
        created: 27,
        steps: [
          { action: "start_collection", actor: authorityId, to: "collecting", daysAgo: 26 },
          { action: "mark_collected", actor: authorityId, to: "collected", daysAgo: 24 },
          { action: "close", actor: authorityId, to: "closed", daysAgo: 24 },
        ],
      },
    ];

    for (const r of reports) {
      const finalStatus = r.steps.length ? r.steps[r.steps.length - 1].to : r.kind === "field" ? "approved" : "pending";
      const updated = r.steps.length ? r.steps[r.steps.length - 1].daysAgo : r.created;
      const id = Number(
        insertReport.run(
          r.kind,
          r.title,
          r.description,
          r.type,
          r.kg,
          r.source ?? "estimate",
          r.note ?? "",
          r.lat,
          r.lng,
          r.area,
          r.address,
          finalStatus,
          r.reporter,
          r.center ?? null,
          daysAgo(r.created, 3),
          daysAgo(updated, 1),
        ).lastInsertRowid,
      );
      setCode.run(`${r.kind === "field" ? "FR" : "WT"}-${2000 + id}`, id);
      const initial = r.kind === "field" ? "approved" : "pending";
      insertEvent.run(id, r.reporter, "created", null, initial, "", daysAgo(r.created, 3));
      let from = initial;
      for (const step of r.steps) {
        insertEvent.run(id, step.actor, step.action, from, step.to, step.note ?? "", daysAgo(step.daysAgo, 1));
        from = step.to;
      }
      if (r.receipt && r.center) {
        const createdBy = r.center === centerId ? centerUserId : r.center === center2Id ? center2UserId : center3UserId;
        insertReceipt.run(id, r.center, r.receipt.kg, 1, "", createdBy, daysAgo(r.receipt.daysAgo, 1));
      }
    }

    const insertNotification = db.prepare(
      "INSERT INTO notifications (user_id, title, body, link, read, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    );
    insertNotification.run(citizenId, "تم اعتماد بلاغك", "بلاغك «تراكم عبوات بلاستيكية» أصبح معتمدًا.", "/dashboard/reports/WT-2001", 0, daysAgo(1));
    insertNotification.run(citizenId, "تم جمع البلاغ", "تم جمع «أكياس بلاستيك على الرصيف».", "/dashboard/reports/WT-2003", 1, daysAgo(8));
    insertNotification.run(adminId, "طلب انضمام مركز تدوير", "شركة إعادة الحياة بانتظار التفعيل.", "/dashboard/users?status=pending", 0, daysAgo(1));
    insertNotification.run(adminId, "طلب انضمام جهة مختصة", "هيئة نظافة حلوان بانتظار التفعيل.", "/dashboard/users?status=pending", 0, daysAgo(2));
    insertNotification.run(centerUserId, "فرصة جديدة مطابقة", "بلاغ زجاج معتمد ضمن نطاق المركز.", "/dashboard/opportunities", 0, daysAgo(3));
    insertNotification.run(citizenId, "بلاغك قيد المراجعة", "استلمنا بلاغ «مخلفات مطعم عضوية» وسيُراجع قريبًا.", "/dashboard/reports?status=pending", 0, daysAgo(0));
    insertNotification.run(citizenId, "تم إغلاق البلاغ", "اكتملت معالجة «مخلفات عضوية خلف السوق». شكرًا لمساهمتك!", "/dashboard/reports/WT-2004", 1, daysAgo(17));
    insertNotification.run(citizen2Id, "تم رفض البلاغ", "بلاغ «مخلفات بناء على جانب الطريق» رُفض. اطّلع على السبب.", "/dashboard/reports/WT-2007", 0, daysAgo(5));
    insertNotification.run(authorityId, "بلاغات جديدة بانتظار المراجعة", "يوجد بلاغات مواطنين جديدة تحتاج قرارًا.", "/dashboard/reports?status=pending", 0, daysAgo(0));
    insertNotification.run(authorityId, "قبول مركز لبلاغ", "مركز المسار الأخضر قبل بلاغ «عبوات زيت بلاستيكية».", "/dashboard/collection", 0, daysAgo(4));
    insertNotification.run(authorityId, "تم استلام شحنة", "مركز المسار الأخضر سجّل استلام 270 كجم زجاج.", "/dashboard/reports", 1, daysAgo(8));
    insertNotification.run(centerUserId, "شحنة جاهزة للاستلام", "تم جمع «عبوات زيت بلاستيكية» وهي جاهزة للتسليم للمركز.", "/dashboard/receipts", 0, daysAgo(2));
    insertNotification.run(centerUserId, "فرصة ورق وكرتون", "بلاغ «صناديق كرتون أمام المول» ضمن نطاقك.", "/dashboard/opportunities", 1, daysAgo(1));
    insertNotification.run(center2UserId, "فرصة إلكترونيات", "بلاغ «أجهزة إلكترونية قديمة» ضمن نطاقك.", "/dashboard/opportunities", 0, daysAgo(2));
    insertNotification.run(center3UserId, "فرصة جديدة مطابقة", "بلاغ «جرائد ومجلات قديمة» ضمن نطاقك.", "/dashboard/opportunities", 0, daysAgo(2));
    insertNotification.run(adminId, "مستخدم موقوف", "تم إيقاف حساب بسبب بلاغات وهمية متكررة.", "/dashboard/users?status=suspended", 1, daysAgo(10));

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
