
import logoIton from '../assets/logo-iton.webp';

export default function Brand({
  light = false
}: {
  light?: boolean;
}) {

  return (
    <div className={'brand' + (light ? ' brand-light' : '')}>

      <div className="brand-icon brand-image">
        <img
          src={logoIton}
          alt="Símbolo oficial da ITON"
        />
      </div>

      <div>
        <strong>ITON</strong>
        <small>ESCALAS</small>
      </div>

    </div>
  );
}
