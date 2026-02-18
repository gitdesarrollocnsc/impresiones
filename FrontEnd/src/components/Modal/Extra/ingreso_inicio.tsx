import logo from "../../../assets/img/logo.png";

export default function Ingreso_inicio() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <img
        src={logo}
        alt="logo Inicio"
        className=" w-80 sm:w-120 md:w-150 lg:w-170 xl:w-170 h-auto"
      />
    </div>
  );
}
