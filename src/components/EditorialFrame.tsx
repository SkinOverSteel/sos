import Image from "next/image";

const panoramas = ["sleep", "dawn", "bill", "amber", "conversation", "chairs", "running", "rain"] as const;
type Frame = "window" | "hands" | "profile" | "skin" | "neck" | "linen" | typeof panoramas[number];

export function EditorialFrame({ frame, hero = false }: { frame: Frame; hero?: boolean }) {
  const wide = panoramas.some(name => name === frame);
  return (
    <div className={hero ? "editorial-frame portrait" : "editorial-frame"} data-frame={frame} aria-hidden="true">
      <Image src={`/editorial/${frame}.webp`} alt="" width={wide ? 760 : 506} height={wide ? 246 : 506} unoptimized loading={hero ? "eager" : "lazy"} />
    </div>
  );
}

// Choose by subject, independent of the evidence grade or the active library filter.
const frames: Record<string, Frame> = {
  "atx-304": "running",
  "retatrutide": "amber",
  "erectile-function-signal": "profile",
  "how-an-erection-works": "skin",
  "morning-erections": "dawn",
  "pelvic-floor-and-erections": "running",
  "sleep-and-erections": "sleep",
  "premature-ejaculation": "rain",
  "psychogenic-ed": "conversation",
  "peyronies-disease": "hands",
  "venous-leak": "chairs",
  "low-desire-vs-ed": "linen",
  "delayed-ejaculation": "dawn",
  "hard-flaccid": "neck",
  "nocturnal-tumescence-testing": "sleep",
  "penile-doppler-ultrasound": "chairs",
  "cavernosography": "hands",
  "testosterone-therapy": "conversation",
  "pde5-long-term": "window",
  "pde5-lineup": "amber",
  "trt-fertility": "rain",
  "shockwave-therapy": "chairs",
  "post-prostatectomy-rehabilitation": "running",
  "xiaflex-collagenase": "hands",
  "penile-injections": "linen",
  "apomorphine-troches": "amber",
  "bremelanotide-pde5": "skin",
  "urologist-visit": "chairs",
  "telemedicine-visit": "conversation",
  "testosterone-test-cost": "bill",
  "what-it-costs": "hands",
  "generic-pde5-value": "amber",
  "enhancement": "neck",
  "product-forms": "amber",
  "priapism-clock": "dawn",
  "cialis-pre-workout": "running",
  "death-grip": "hands",
  "stuck-cock-ring": "skin",
  "semen-retention": "rain",
  "honey-packets": "bill",
  "lying-to-your-urologist": "conversation",
  "withdrawn-erection-drugs": "amber",
  "proviron-underground": "neck",
  "wolverine-blend": "skin",
  "pegym-decade": "window",
};

const plates: Record<string, [string, number]> = {
  "training-for-erections": ["flow", 335],
  "ed-workup": ["walls", 388],
  "read-your-labs": ["blood", 287],
  "trt-high-hematocrit": ["blood", 287],
};

export function ArticleArt({ slug }: { slug: string }) {
  const plate = plates[slug];
  return plate ? (
    <Image className="engraved-plate" src={`/editorial/${plate[0]}.webp`} width={1536} height={plate[1]} unoptimized alt="" />
  ) : (
    <EditorialFrame frame={frames[slug] ?? "linen"} />
  );
}
