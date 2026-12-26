import { useState, type ChangeEvent } from "react";
import { FieldsetCustom } from "../../CustomControls/FieldsetCustom/FieldsetCustom";
import { SingleInput } from "../../CustomControls/SingleInput/SingleInput";
import {
  PersonClass,
  personSchema,
  type PersonClassType,
} from "../../../classes/PersonClass";
import { ButtonUniversal } from "../../CustomControls/ButtonUniversal/ButtonUniversal";
import { Save, StepBack, StepForward } from "lucide-react";
import styles from "./PersonForm.module.scss";
import { RadioButton } from "../../CustomControls/RadioButton/RadioButton";
import { useLocalStorage } from "../../../hooks/useLocalStorage";
import toast from "react-hot-toast";

export type TypePerson = PersonClassType["type"];

const APPLICANTS_STORAGE_KEY = "motolex.applicants";
const MAX_APPLICANTS = 10;
const savedApplicantsSchema = personSchema.array().max(MAX_APPLICANTS);

export function PersonForm() {
  const [applicantData, setApplicantData] = useState<PersonClassType>({
    type: "osobaPrawna", // Domyślnie ustawiamy na "osobaPrawna"
    personId: "",
    name: "",
    address: "",
    postalCode: "",
    city: "",
    emailAddress: "",
    electronicDeliveryAddress: "",
    telephoneNumber: "",
  });

  const [selectedApplicantIndex, setSelectedApplicantIndex] = useState<
    number | null
  >(null);

  //Dane z localStorage
  const [savedApplicants, setSavedApplicants] = useLocalStorage<
    PersonClassType[]
  >([], APPLICANTS_STORAGE_KEY);

  const [touched, setTouched] = useState<
    Partial<Record<keyof PersonClassType, boolean>>
  >({});

  const validation = personSchema.safeParse(applicantData);

  //Funkcja do pobierania błędów walidacji dla danego pola, jeśli pole zostało dotknięte (touched)
  function getFieldError(name: keyof PersonClassType): string | undefined {
    if (!touched[name] || validation.success) return undefined;

    return validation.error.issues.find((issue) => issue.path[0] === name)
      ?.message;
  }

  //Błędy (tekst błędu zdefiniowany w schemacie walidacji zod w klasie PersonClass)
  const personIdError = getFieldError("personId");
  const nameError = getFieldError("name");
  const addressError = getFieldError("address");
  const postalCodeError = getFieldError("postalCode");
  const cityError = getFieldError("city");
  const emailAddressError = getFieldError("emailAddress");
  const telephoneNumberError = getFieldError("telephoneNumber");
  const electronicDeliveryAddressError = getFieldError(
    "electronicDeliveryAddress",
  );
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
    if (name === "personId") {
      const maxLength = applicantData.type === "osobaFizyczna" ? 11 : 14;
      const digits = value.replace(/[^0-9]/g, "").slice(0, maxLength);
      updateField("personId", digits);
      return;
    }
    if (name === "postalCode") {
      const digits = value.replace(/[^0-9]/g, "").slice(0, 5);
      updateField("postalCode", digits);
      return;
    }
    if (name === "telephoneNumber") {
      const filtered = value.replace(/[^0-9 +-]/g, "").replace(/(?!^)\+/g, "");
      updateField("telephoneNumber", filtered);
      return;
    }
    if (name === "electronicDeliveryAddress") {
      updateField(
        "electronicDeliveryAddress",
        value.toUpperCase().slice(0, 26),
      );
      return;
    }

    if (
      name === "name" ||
      name === "address" ||
      name === "city" ||
      name === "emailAddress"
    ) {
      updateField(name, value);
    }
  }

  //Funkcja do obsługi zdarzenia wyczyść dla pól formularza
  function handleClear(input: HTMLInputElement): void {
    const { name } = input;

    if (
      name === "personId" ||
      name === "name" ||
      name === "address" ||
      name === "postalCode" ||
      name === "city" ||
      name === "emailAddress" ||
      name === "telephoneNumber" ||
      name === "electronicDeliveryAddress"
    ) {
      updateField(name, "");
    }
  }

  //Funkcja do obsługi zdarzenia blur dla pól formularza
  function handleBlur(name: keyof PersonClassType): void {
    setTouched((previous) => ({ ...previous, [name]: true }));
  }

  function browseApplicants(direction: "previous" | "next"): void {
    const result = savedApplicantsSchema.safeParse(savedApplicants);

    if (!result.success) {
      toast.error("Nie można odczytać zapisanych wnioskodawców.");
      return;
    }

    const applicants = result.data;

    if (applicants.length === 0) {
      toast.error("Nie ma zapisanych wnioskodawców.");
      return;
    }

    const nextIndex =
      selectedApplicantIndex === null
        ? direction === "next"
          ? 0
          : applicants.length - 1
        : (selectedApplicantIndex +
            (direction === "next" ? 1 : -1) +
            applicants.length) %
          applicants.length;

    setApplicantData({ ...applicants[nextIndex] });
    setSelectedApplicantIndex(nextIndex);

    // Nowo wczytane dane nie mają statusu pól dotkniętych.
    setTouched({});
  }

  //Funkcja do obsługi kliknięcia przycisku "Zapisz wnioskodawcę"
  function handleClickSave(): void {
    const toastId = "save-applicant";
    // Pokazujemy błędy również w polach, których użytkownik nie odwiedził.
    setTouched({
      personId: true,
      name: true,
      address: true,
      postalCode: true,
      city: true,
      type: true,
      emailAddress: true,
      telephoneNumber: true,
      electronicDeliveryAddress: true,
    });

    const result = personSchema.safeParse(applicantData);

    if (!result.success) {
      const messages = [
        ...new Set(result.error.issues.map((issue) => issue.message)),
      ];

      const errorMessage = messages.map((msg, index) => {
        return `${index + 1}. ${msg}`;
      });
      errorMessage.unshift(
        "Nie można zapisać wnioskodawcy, ponieważ dane są nieprawidłowe. Popraw błędy i spróbuj ponownie.",
      );
      toast.error(errorMessage.join("\n"), {
        id: toastId,
        style: {
          whiteSpace: "pre-line",
        },
      });
      return;
    }

    const storedValidation = savedApplicantsSchema.safeParse(savedApplicants);
    if (!storedValidation.success) {
      toast.error("Zapisane dane są nieprawidłowe. Nie zostały nadpisane.", {
        id: toastId,
      });
      return;
    }
    const applicants = storedValidation.data;
    const person = new PersonClass(result.data);
    const personData = person.toJSON();

    const existingIndex = applicants.findIndex(
      (applicant) =>
        applicant.personId === person.personId &&
        applicant.type === person.type,
    );

    if (existingIndex >= 0) {
      setSavedApplicants(
        applicants.map((applicant, index) =>
          index === existingIndex ? personData : applicant,
        ),
      );

      toast.success("Dane wnioskodawcy zostały zaktualizowane.", {
        id: toastId,
      });
      return;
    }

    if (applicants.length >= MAX_APPLICANTS) {
      toast.error("Możesz zapisać maksymalnie 10 wnioskodawców.", {
        id: toastId,
      });
      return;
    }

    setSavedApplicants([...applicants, personData]);
    toast.success("Wnioskodawca został dodany do listy.", {
      id: toastId,
    });
  }

  return (
    <form className={styles.personForm} noValidate>
      <FieldsetCustom
        legend={`Dane wnioskodawcy: ${selectedApplicantIndex !== null ? ` (${selectedApplicantIndex + 1})` : "1"} z ${savedApplicants.length > 0 ? savedApplicants.length : "1"}`}
      >
        <div className={styles.radioAndButtonsContainer}>
          <div className={styles.typeRadioContainer}>
            <RadioButton
              name="type"
              id="radio-osobaFizyczna"
              value="osobaFizyczna"
              label="Osoba fizyczna"
              checked={applicantData.type === "osobaFizyczna"}
              onChange={handleChange}
              layout="vertical"
            />
            <RadioButton
              name="type"
              id="radio-osobaPrawna"
              value="osobaPrawna"
              label="Osoba prawna"
              checked={applicantData.type === "osobaPrawna"}
              onChange={handleChange}
              layout="vertical"
            />
          </div>
          <div className={styles.prevNextButtonsContainer}>
            <ButtonUniversal
              type="button"
              name="button-prevoius-person"
              onClick={() => browseApplicants("previous")}
              disabled={savedApplicants.length === 0}
              icon={<StepBack />}
              iconPosition="end"
              variant="primary"
              size="medium"
              data-tooltip-id="app-tooltip"
              data-tooltip-content={tooltipButtonPrevApplicant()}
              data-tooltip-variant="info"
            >
              {""}
            </ButtonUniversal>
            <ButtonUniversal
              type="button"
              name="button-next-person"
              onClick={() => browseApplicants("next")}
              disabled={savedApplicants.length === 0}
              icon={<StepForward />}
              iconPosition="end"
              variant="primary"
              size="medium"
              data-tooltip-id="app-tooltip"
              data-tooltip-content={tooltipButtonNextApplicant()}
              data-tooltip-variant="info"
            >
              {""}
            </ButtonUniversal>
          </div>
        </div>
        <SingleInput
          id={`id-applicant-personId`}
          name="personId"
          label={
            applicantData.type === "osobaFizyczna" ? "Nr PESEL" : "Nr REGON"
          }
          value={applicantData.personId}
          type="text"
          inputMode="numeric"
          maxLength={applicantData.type === "osobaFizyczna" ? 11 : 14}
          required
          aria-invalid={Boolean(personIdError)}
          data-tooltip-id="app-tooltip"
          data-tooltip-content={personIdError}
          data-tooltip-variant="error"
          onChange={handleChange}
          onBlur={() => handleBlur("personId")}
          onClear={handleClear}
        />
        <SingleInput
          id={`id-applicant-name`}
          name="name"
          label={
            applicantData.type === "osobaFizyczna"
              ? "Imię i nazwisko"
              : "Nazwa firmy"
          }
          value={applicantData.name}
          type="text"
          inputMode="text"
          required
          aria-invalid={Boolean(nameError)}
          data-tooltip-id="app-tooltip"
          data-tooltip-content={nameError}
          data-tooltip-variant="error"
          onChange={handleChange}
          onBlur={() => handleBlur("name")}
          onClear={handleClear}
        />
        <SingleInput
          id={`id-applicant-address`}
          name="address"
          label="Ulica i nr domu"
          value={applicantData.address}
          type="text"
          inputMode="text"
          required
          aria-invalid={Boolean(addressError)}
          data-tooltip-id="app-tooltip"
          data-tooltip-content={addressError}
          data-tooltip-variant="error"
          onChange={handleChange}
          onBlur={() => handleBlur("address")}
          onClear={handleClear}
        />
        <div className={styles.cityPostalCodeContainer}>
          <SingleInput
            id={`id-applicant-postalCode`}
            name="postalCode"
            label="Kod pocztowy"
            value={
              applicantData.postalCode.length >= 2
                ? `${applicantData.postalCode.slice(0, 2)}-${applicantData.postalCode.slice(2)}`
                : applicantData.postalCode
            }
            type="text"
            inputMode="numeric"
            required
            aria-invalid={Boolean(postalCodeError)}
            data-tooltip-id="app-tooltip"
            data-tooltip-content={postalCodeError}
            data-tooltip-variant="error"
            onChange={handleChange}
            onBlur={() => handleBlur("postalCode")}
            onClear={handleClear}
          />
          <SingleInput
            id={`id-applicant-city`}
            name="city"
            label="Miasto"
            value={applicantData.city}
            type="text"
            required
            aria-invalid={Boolean(cityError)}
            data-tooltip-id="app-tooltip"
            data-tooltip-content={cityError}
            data-tooltip-variant="error"
            onChange={handleChange}
            onBlur={() => handleBlur("city")}
            onClear={handleClear}
          />
        </div>
        <SingleInput
          id={`id-applicant-emailAddress`}
          name="emailAddress"
          label="E-mail (opcjonalne)"
          value={applicantData.emailAddress}
          type="email"
          aria-invalid={Boolean(emailAddressError)}
          data-tooltip-id="app-tooltip"
          data-tooltip-content={emailAddressError}
          data-tooltip-variant="error"
          onChange={handleChange}
          onBlur={() => handleBlur("emailAddress")}
          onClear={handleClear}
        />
        <SingleInput
          id={`id-applicant-electronicDeliveryAddress`}
          name="electronicDeliveryAddress"
          label="Adres do e-Doręczeń (opcjonalne)"
          value={applicantData.electronicDeliveryAddress}
          type="text"
          aria-invalid={Boolean(electronicDeliveryAddressError)}
          data-tooltip-id="app-tooltip"
          data-tooltip-content={electronicDeliveryAddressError}
          data-tooltip-variant="error"
          onChange={handleChange}
          onBlur={() => handleBlur("electronicDeliveryAddress")}
          onClear={handleClear}
        />
        <SingleInput
          id={`id-applicant-telephoneNumber`}
          name="telephoneNumber"
          label="Nr telefonu (opcjonalne)"
          value={applicantData.telephoneNumber}
          type="tel"
          inputMode="tel"
          maxLength={26}
          aria-invalid={Boolean(telephoneNumberError)}
          data-tooltip-id="app-tooltip"
          data-tooltip-content={telephoneNumberError}
          data-tooltip-variant="error"
          onChange={handleChange}
          onBlur={() => handleBlur("telephoneNumber")}
          onClear={handleClear}
        />
        <div>
          <div></div>
          <div>
            <ButtonUniversal
              type="button"
              name="button-save"
              onClick={handleClickSave}
              icon={<Save />}
              iconPosition="end"
              variant="primary"
              size="medium"
              data-tooltip-id="app-tooltip"
              data-tooltip-content={tooltipButtonSaveApplicant()}
              data-tooltip-variant="info"
            >
              Zapisz wnioskodawcę
            </ButtonUniversal>
          </div>
        </div>
      </FieldsetCustom>
    </form>
  );
}

//Tooltipy dla przycisków zapisania i przechodzenia między wnioskodawcami
function tooltipButtonSaveApplicant() {
  const message =
    "Zapisuje dane aktualnego wnioskodawcy, aby można było wykorzystać je przy wypełnianiu kolejnych wniosków bez ponownego wpisywania. Dane będą dostępne tylko w tej samej przeglądarce i profilu na tym samym urządzeniu, dopóki nie zostaną usunięte dane witryny. W innej przeglądarce lub na innym urządzeniu nie będą dostępne.";
  return message;
}

function tooltipButtonPrevApplicant() {
  const message = "Pokaż poprzednie dane wnioskodawcy.";
  return message;
}

function tooltipButtonNextApplicant() {
  const message = "Pokaż następne dane wnioskodawcy.";
  return message;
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
