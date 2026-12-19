
import { z } from "zod";

export const personSchema = z.object({
  personId: z.string(),
  name: z.string().trim().min(1, "Nazwa wnioskodawcy jest wymagana."),
  address: z.string().trim().min(1, "Adres wnioskodawcy jest wymagany."),
  postalCode: z.string().trim().min(1, "Kod pocztowy jest wymagany."),
  city: z.string().trim().min(1, "Miasto jest wymagane."),
  type: z.enum(["osobaFizyczna", "osobaPrawna"]),
  emailAddress: z.string().email("Nieprawidłowy adres e-mail."),
  telephoneNumber: z.string().trim().min(1, "Numer telefonu jest wymagany."),
  electronicDeliveryAddress: z.string().email("Nieprawidłowy adres e-mail do dostawy elektronicznej."),
});

export type PersonClassType = z.infer<typeof personSchema>;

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

}
