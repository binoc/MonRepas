export type ProfileName = "Marc" | "Christine";

export type Profile = {
  id: string;
  name: ProfileName;
  createdAt: string;
  isDefault: boolean;
  // Largeur du pouce mesurée au plus large, en cm (1 décimale).
  thumbWidthCm: number | null;
};

export type MealType =
  | "petit-déjeuner"
  | "déjeuner"
  | "dîner"
  | "collation"
  | "grignotage"
  | "boisson"
  | "autre";

export type LocationType =
  | "domicile"
  | "travail"
  | "restaurant"
  | "déplacement"
  | "famille/amis"
  | "autre";

export type CompanyType =
  | "seul"
  | "conjoint/famille"
  | "amis"
  | "collègues"
  | "autre";

export type SimultaneousActivityType =
  | "aucune"
  | "lecture"
  | "travail"
  | "télévision"
  | "radio/podcast"
  | "ordinateur"
  | "téléphone"
  | "conduite"
  | "autre";

export type FoodUnit =
  | "grammes"
  | "assiette"
  | "bol"
  | "verre"
  | "cuillère à soupe"
  | "cuillère à café"
  | "tranche"
  | "paquet"
  | "morceau"
  | "portion"
  | "autre";

export type FoodItem = {
  id: string;
  name: string;
  quantity?: number | string;
  unit?: FoodUnit;
};

export type MainReasonType =
  | "faim"
  | "envie"
  | "plaisir"
  | "habitude"
  | "disponibilité alimentaire"
  | "stress"
  | "fatigue"
  | "contrariété"
  | "convivialité"
  | "obligation sociale"
  | "autre";

export type ControlThought =
  | "c’est trop gras"
  | "c’est trop sucré"
  | "j’en ai déjà mangé aujourd’hui"
  | "je n’aurais pas dû manger"
  | "je n’aurais pas dû me resservir"
  | "je dois limiter la quantité"
  | "demain je recommence vraiment"
  | "j’ai été tenté"
  | "autre";

export type DesireLevel = "pas du tout" | "un peu" | "beaucoup";

export type StopReasonType =
  | "je n’avais plus faim"
  | "je n’avais plus envie de manger"
  | "il n’y avait plus rien"
  | "j’ai décidé d’arrêter"
  | "je me sentais plein"
  | "je ne pouvais plus avaler"
  | "je devais reprendre une activité"
  | "autre";

export type DiscomfortSymptom =
  | "lourdeur"
  | "pesanteur"
  | "douleur abdominale"
  | "nausée"
  | "écœurement"
  | "autre";

export type LossOfControlLevel = "aucune" | "légère" | "nette" | "totale";

export type LossOfControlDetail =
  | "je ne pouvais pas m’empêcher de manger"
  | "je ne pouvais pas m’arrêter"
  | "j’ai mangé plus que prévu"
  | "j’ai mangé sans faim"
  | "j’ai mangé pour gérer une émotion"
  | "je me suis dit que je reprendrais demain"
  | "autre";

export type LossOfControlTrigger =
  | "ennui"
  | "fatigue"
  | "stress"
  | "contrariété"
  | "frustration"
  | "solitude"
  | "disponibilité alimentaire"
  | "écran"
  | "autre";

export type FoodEntry = {
  id: string;
  profileId: string;
  createdAt: string;
  updatedAt: string;
  dateTime: string;
  mealType: MealType;
  location: LocationType;
  company: CompanyType;
  simultaneousActivity: SimultaneousActivityType;
  eatingWhileDoingSomething: boolean;
  foods: FoodItem[];
  mainReason: MainReasonType;
  foodListeningScore: number | null;
  mentalControlScore: number | null;
  controlThoughts: ControlThought[];
  hungerBefore: number | null;
  satietyAfter: number | null;
  desireToContinueEating: DesireLevel | null;
  stopReason: StopReasonType | null;
  postMealComfort: number | null;
  discomfortSymptoms: DiscomfortSymptom[];
  lossOfControlLevel: LossOfControlLevel;
  lossOfControlDetails: LossOfControlDetail[];
  lossOfControlTriggers: LossOfControlTrigger[];
  photoId?: string | null;
  comment?: string;
  schemaVersion: number;
};

export type Photo = {
  id: string;
  entryId: string;
  profileId: string;
  blob: Blob;
  thumbnailBlob: Blob;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  thumbnailWidth: number;
  thumbnailHeight: number;
  thumbnailSizeBytes: number;
  createdAt: string;
};

export type AppSettings = {
  id: "main";
  trackingStartDate: string | null;
  lastExportAtByProfile: Record<string, string | null>;
};
