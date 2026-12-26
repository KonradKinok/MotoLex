
import { z } from "zod";

const personBaseSchema = z.object({
  type: z.enum(["osobaFizyczna", "osobaPrawna"]),
  personId: z.string(),
  name: z.string().trim().min(1, "Nazwa wnioskodawcy jest wymagana."),
  address: z.string().trim().min(1, "Adres wnioskodawcy jest wymagany."),
  postalCode: z.string()
    .trim()
    .min(1, "Kod pocztowy jest wymagany.")
    .regex(/^[0-9]{5}$/, "Kod pocztowy musi składać się z dokładnie 5 cyfr."),
  city: z.string().trim().min(1, "Miasto jest wymagane."),
  emailAddress: z.string()
    .trim()
    .pipe(
      z.union([
        z.literal(""),
        z.email("Nieprawidłowy adres e-mail."),
      ]),
    ),
  telephoneNumber: z.string().trim(),
  electronicDeliveryAddress: z.string().trim(),
});

export type PersonClassType = z.infer<typeof personBaseSchema>;

export type TypePerson = PersonClassType["type"];

export class PersonClass {
  constructor(
    person: PersonClassType
  ) {
    this._personId = person.personId;
    this._name = person.name;
    this._address = person.address;
    this._postalCode = person.postalCode;
    this._city = person.city;
    this._type = person.type;
    this._emailAddress = person.emailAddress;
    this._telephoneNumber = person.telephoneNumber;
    this._electronicDeliveryAddress = person.electronicDeliveryAddress;
  }

  private _personId: string;
  public get personId(): string {
    return this._personId;
  }

  private _name: string;
  public get name(): string {
    return this._name;
  }

  private _address: string;
  public get address(): string {
    return this._address;
  }

  private _postalCode: string;
  public get postalCode(): string {
    return this._postalCode;
  }

  private _city: string;
  public get city(): string {
    return this._city;
  }

  private _type: TypePerson;
  public get type(): TypePerson {
    return this._type;
  }

  private _emailAddress: string;
  public get emailAddress(): string {
    return this._emailAddress;
  }

  private _telephoneNumber: string;
  public get telephoneNumber(): string {
    return this._telephoneNumber;
  }

  private _electronicDeliveryAddress: string;
  public get electronicDeliveryAddress(): string {
    return this._electronicDeliveryAddress;
  }




  //Funkcja walidacyjna dla PESEL
  public static validatePesel(value: string): boolean {
    if (!/^[0-9]{11}$/.test(value)) return false;

    const digits = [...value].map(Number);
    const encodedMonth = Number(value.slice(2, 4));
    const centuries = [1900, 2000, 2100, 2200, 1800];
    const century = centuries[Math.floor(encodedMonth / 20)];
    const month = encodedMonth % 20;
    if (century === undefined || month < 1 || month > 12) return false;

    const year = century + Number(value.slice(0, 2));
    const day = Number(value.slice(4, 6));
    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) return false;

    const sum = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3].reduce(
      (total, weight, index) => total + digits[index] * weight,
      0,
    );
    return (10 - (sum % 10)) % 10 === digits[10];
  }

  //Funkcja walidacyjna dla REGON
  public static validateRegon(value: string): boolean {
    if (!/^(?:[0-9]{9}|[0-9]{14})$/.test(value) || /^0+$/.test(value)) {
      return false;
    }

    function hasValidChecksum(number: string, weights: number[]): boolean {
      const sum = weights.reduce(
        (total, weight, index) => total + Number(number[index]) * weight,
        0,
      );
      const remainder = sum % 11;
      return (remainder === 10 ? 0 : remainder) === Number(number[number.length - 1]);
    }

    if (!hasValidChecksum(value.slice(0, 9), [8, 9, 2, 3, 4, 5, 6, 7])) {
      return false;
    }
    return value.length === 9 || hasValidChecksum(
      value,
      [2, 4, 8, 5, 0, 9, 7, 3, 6, 1, 2, 4, 8],
    );
  }

  //Funkcja walidacyjna dla numeru telefonu
  public static validateTelephoneNumber(value: string): boolean {
    if (!/^\+?[0-9 -]+$/.test(value)) return false;

    const normalized = value.replace(/[ -]/g, "");
    return /^(?:\+48)?[0-9]{9}$/.test(normalized);
  }

  //Funkcja walidacyjna dla adresu do e-Doręczeń
  public static validateElectronicDeliveryAddress(value: string): boolean {
    const match = /^AE:PL-([0-9]{5})-([0-9]{5})-([A-Z]{5})-([0-9]{2})$/.exec(value);
    if (!match) return false;

    const [, firstNumber, secondNumber, letters, controlDigits] = match;
    const lettersSum = [...letters].reduce(
      (sum, letter) => sum + letter.charCodeAt(0),
      0,
    );
    const numbersSum = Number(firstNumber) + Number(secondNumber);
    const difference = Math.abs(lettersSum - numbersSum);
    const checksum = [...String(difference)].reduce(
      (sum, digit) => sum + Number(digit),
      0,
    );

    return String(checksum).padStart(2, "0") === controlDigits;
  }

  public toJSON(): PersonClassType {
    return {
      personId: this.personId,
      name: this.name,
      address: this.address,
      postalCode: this.postalCode,
      city: this.city,
      type: this.type,
      emailAddress: this.emailAddress,
      telephoneNumber: this.telephoneNumber,
      electronicDeliveryAddress: this.electronicDeliveryAddress,
    };
  }
}

export const personSchema = personBaseSchema.superRefine((person, context) => {
  if (
    person.telephoneNumber !== "" &&
    !PersonClass.validateTelephoneNumber(person.telephoneNumber)
  ) {
    context.addIssue({
      code: "custom",
      path: ["telephoneNumber"],
      message: "Wprowadź 9 cyfr numeru telefonu, opcjonalnie z prefiksem +48.",
    });
  }

  if (
    person.electronicDeliveryAddress !== "" &&
    !PersonClass.validateElectronicDeliveryAddress(person.electronicDeliveryAddress)
  ) {
    context.addIssue({
      code: "custom",
      path: ["electronicDeliveryAddress"],
      message: "Nieprawidłowy adres do e-Doręczeń. Sprawdź format AE:PL-XXXXX-XXXXX-YYYYY-ZZ i cyfry kontrolne.",
    });
  }

  const isNaturalPerson = person.type === "osobaFizyczna";
  const identifierName = isNaturalPerson ? "PESEL" : "REGON";
  const isValid = isNaturalPerson
    ? PersonClass.validatePesel(person.personId)
    : PersonClass.validateRegon(person.personId);

  if (!isValid) {
    context.addIssue({
      code: "custom",
      path: ["personId"],
      message: person.personId === ""
        ? `Numer ${identifierName} jest wymagany.`
        : `Nieprawidłowy numer ${identifierName}.`,
    });
  }
});
