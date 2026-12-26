
export type Route = (typeof ROUTES)[keyof typeof ROUTES];
export const APPLICATION_NAME = "PojazdLex";
export const ROUTES = {
  home: "/",

  vehicleOwners: "/dla-wlascicieli",
  documents: "/dla-wlascicieli/dokumenty",
  applications: "/dla-wlascicieli/wnioski",
  professionalVehicleRegistration: "/dla-wlascicieli/wnioski/profesjonalna-rejestracja-pojazdu",
  pays: "/dla-wlascicieli/oplaty",

  employees: "/dla-pracownikow",
  laws: "/dla-pracownikow/przepisy-prawne",
  homologation: "/dla-pracownikow/homologacja",
  vehicleCategories: "/dla-pracownikow/homologacja/kategorie-pojazdow",
  // legalRegulations: "/dla-pracownikow/homologacja/przepisy-prawne",

  calculator: "/kalkulator",
  penaltiesCalculator: "/kalkulator/kary",
  vinCalculator: "/kalkulator/vin",
  permanentLossCalculator: "/kalkulator/trwala-utrata",
  administrativeDeadlines: "/kalkulator/terminy-administracyjne",

  privacyPolicy: "/polityka-prywatnosci",

} as const;

export const PUBLIC_ROUTES = Object.values(ROUTES);
