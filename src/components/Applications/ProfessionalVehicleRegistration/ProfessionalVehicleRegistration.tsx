// import { type SubmitEvent } from "react";
import { FieldsetCustom } from "../../CustomControls/FieldsetCustom/FieldsetCustom";
import styles from "./ProfessionalVehicleRegistration.module.scss";
import { PersonForm } from "../../Forms/PersonForm/PersonForm";

export function ProfessionalVehicleRegistration() {
  // function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
  //   event.preventDefault();
  // }

  return (
    <div className={styles.componentProfessionalVehicleRegistrationContainer}>
      <FieldsetCustom
        legend={`Dane do wniosku o profesjonalną rejestrację pojazdu:`}
      >
        <PersonForm />
      </FieldsetCustom>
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
