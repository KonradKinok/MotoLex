import { useState, type ChangeEvent } from "react";
import { FieldsetCustom } from "../../CustomControls/FieldsetCustom/FieldsetCustom";
import { SingleInput } from "../../CustomControls/SingleInput/SingleInput";
import {
  personSchema,
  type PersonClassType,
} from "../../../classes/PersonClass";
import styles from "./ProfessionalVehicleRegistration.module.scss";

export type TypePerson = PersonClassType["type"];

export function ProfessionalVehicleRegistration() {
  const [applicantData, setApplicantData] = useState<PersonClassType>({
    personId: "",
    name: "",
    address: "",
    postalCode: "",
    city: "",
    type: "osobaFizyczna",
    emailAddress: "",
    telephoneNumber: "",
    electronicDeliveryAddress: "",
  });

  const [touched, setTouched] = useState<
    Partial<Record<keyof PersonClassType, boolean>>
  >({});

  //Funkcja do pobierania błędów walidacji dla danego pola, jeśli pole zostało dotknięte (touched)
  function getFieldError(name: keyof PersonClassType): string | undefined {
    if (!touched[name]) return undefined;

    const validation = personSchema.shape[name].safeParse(applicantData[name]);

    return validation.success ? undefined : validation.error.issues[0]?.message;
  }
  //Błędy (tekst błędu zdefiniowany w schemacie walidacji zod w klasie PersonClass)
  const nameError = getFieldError("name");
  const addressError = getFieldError("address");

  //Funkcja do aktualizacji wartości pola w stanie applicantData
  function updateField<Key extends keyof PersonClassType>(
    name: Key,
    value: PersonClassType[Key],
  ): void {
    setApplicantData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const { name, value } = event.currentTarget;

    if (name === "type") {
      if (value === "osobaFizyczna" || value === "osobaPrawna") {
        updateField("type", value);
      }
      return;
    }

    if (
      name === "personId" ||
      name === "name" ||
      name === "address" ||
      name === "postalCode" ||
      name === "emailAddress" ||
      name === "telephoneNumber" ||
      name === "electronicDeliveryAddress"
    ) {
      updateField(name, value);
    }
  }
  function handleClear(input: HTMLInputElement): void {
    const { name } = input;

    if (
      name === "personId" ||
      name === "name" ||
      name === "address" ||
      name === "postalCode" ||
      name === "emailAddress" ||
      name === "telephoneNumber" ||
      name === "electronicDeliveryAddress"
    ) {
      updateField(name, "");
    }
  }

  function handleBlur(name: keyof PersonClassType): void {
    setTouched((previous) => ({ ...previous, [name]: true }));
  }

  return (
    <div className={styles.componentPaysContainer}>
      <form className={styles.form} noValidate>
        <FieldsetCustom
          legend={`Dane do wniosku o profesjonalną rejestrację pojazdu:`}
        >
          <FieldsetCustom legend={`Dane wnioskodawcy:`}>
            <SingleInput
              id={`id-applicant-name`}
              name="name"
              label="Wprowadź nazwę wnioskodawcy"
              value={applicantData.name}
              type="text"
              inputMode="text"
              required
              aria-invalid={Boolean(nameError)}
              aria-describedby={
                nameError ? "id-applicant-name-error" : undefined
              }
              data-tooltip-id="app-tooltip"
              data-tooltip-content={nameError}
              data-tooltip-variant="error"
              onChange={handleChange}
              onBlur={() => handleBlur("name")}
              onClear={handleClear}
            />
            <div aria-live="polite" aria-atomic="true">
              {nameError && (
                <p
                  id="id-applicant-name-error"
                  className={styles.visuallyHidden}
                >
                  {nameError}
                </p>
              )}
            </div>
            <SingleInput
              id={`id-applicant-address`}
              name="address"
              label="Wprowadź adres wnioskodawcy"
              value={applicantData.address}
              type="text"
              inputMode="text"
              required
              aria-invalid={Boolean(addressError)}
              aria-describedby={
                addressError ? "id-applicant-address-error" : undefined
              }
              data-tooltip-id="app-tooltip"
              data-tooltip-content={addressError}
              data-tooltip-variant="error"
              onChange={handleChange}
              onBlur={() => handleBlur("address")}
              onClear={handleClear}
            />
            <div aria-live="polite" aria-atomic="true">
              {addressError && (
                <p
                  id="id-applicant-address-error"
                  className={styles.visuallyHidden}
                >
                  {addressError}
                </p>
              )}
            </div>
          </FieldsetCustom>
          <p>test</p>
        </FieldsetCustom>
      </form>
    </div>
  );
}

// const {
//   pord,
//   rozRejestracjaPojazdow,
//   rozSzczegoloweCzynnosci,
//   rozOplatyZaDrPcTr,
//   rozTrybLegalizacjiTrWzoryZl,
//   rozProdukcjaDystrybucjaTr,
//   rozCzasoweWycofanie,
//   rozNadawanieCechIdentyfikacyjnych,
//   rozWzorOplataTrwalaUtrata,
//   rozProfesjonalnaRejestracja,
//   rozProfesjonalnaRejestracjaDystrybucjaPtr,
//   rozStawkaOplatZaSrodowisko,
//   kpw,
//   //Obwieszczenia
//   obwProfesjonalnaRejestracja,
//   obwOplatyTrwalaUtrata,
// } = useAppContext();
