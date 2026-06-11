import React from 'react';
import SvgIcon from '@mui/material/SvgIcon';

// --- Step Icons ---
export const InfoIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm3 12H9v-1.5c0-.01 0-.02.01-.03C9.03 14.2 10.38 13 12 13s2.97 1.2 2.99 2.47c.01.01.01.02.01.03V17z" />
	</SvgIcon>
);

export const MapPinIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z" />
	</SvgIcon>
);

export const TerrainIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z" />
	</SvgIcon>
);

export const DocumentIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6zm2-6h8v2H8v-2zm0-3h8v2H8v-2z" />
	</SvgIcon>
);

// --- Field-specific Icons ---
export const LandNameIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M3 5v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2H5c-1.11 0-2 .9-2 2zm8 12H6v-2h5v2zm4-4H6v-2h9v2zm2-4H6V7h11v2z" />
	</SvgIcon>
);

export const AddressIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z" />
	</SvgIcon>
);

export const AreaIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M19 12h-2v3h-3v2h5v-5zM7 9h3V7H5v5h2V9zm14-6H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16.01H3V4.99h18v14.02z" />
	</SvgIcon>
);

export const LandUseIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z" />
	</SvgIcon>
);

export const TopographyIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z" />
	</SvgIcon>
);

export const PropertyTypeIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M1 11v10h6v-5h2v5h6V11L8 6l-7 5zm12 8h-2v-5H5v5H3v-7l5-3.5 5 3.5v7zm8-3h2v2h-2zm0-8h2v6h-2zm-4-4.5L15 5v1.12L19 9V7h2v4l2 1.5V11l-8-5.5z" />
	</SvgIcon>
);

export const ServicesIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM19 18H6c-2.21 0-4-1.79-4-4s1.78-4 3.99-4h.34C7.15 7.65 9.37 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3s-1.34 3-3 3z" />
	</SvgIcon>
);

export const DescriptionIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
	</SvgIcon>
);

export const PolygonIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M2 22l1-6 14-14 5 5L8 21l-6 1zm16.5-15.5l-3-3 1.5-1.5 3 3-1.5 1.5z" />
		<path d="M5 17l2.5-2.5M10 12l2.5-2.5" strokeWidth="0.5" stroke="currentColor" fill="none" />
	</SvgIcon>
);

export const DrawIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
	</SvgIcon>
);

export const UploadIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z" />
	</SvgIcon>
);

export const ImageIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
	</SvgIcon>
);

export const DeleteIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
	</SvgIcon>
);

export const CheckIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
	</SvgIcon>
);

export const ChevronLeftIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12l4.58-4.59z" />
	</SvgIcon>
);

export const ChevronRightIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6-6-6z" />
	</SvgIcon>
);

export const WaterIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 512 512">
		<path d="M341.641,98.432c-22.17-27.665-45.099-56.269-63.932-86.4C273.033,4.548,264.823,0,256,0s-17.033,4.548-21.709,12.032 c-18.833,30.14-41.762,58.743-63.932,86.4C118.067,163.678,64,231.142,64,320c0,105.865,86.135,192,192,192s192-86.135,192-192 C448,231.142,393.933,163.678,341.641,98.432z M256,486.4c-91.904,0-166.4-74.496-166.4-166.4C89.6,204.8,192,128,256,25.6 C320,128,422.4,204.8,422.4,320C422.4,411.904,347.904,486.4,256,486.4z" fill="currentColor" />
		<path d="M384,309.564c-7.074,0-12.8,5.726-12.8,12.8c0,63.522-51.678,115.2-115.2,115.2c-7.074,0-12.8,5.726-12.8,12.8 c0,7.074,5.726,12.8,12.8,12.8c77.628,0,140.8-63.172,140.8-140.8C396.8,315.29,391.074,309.564,384,309.564z" fill="currentColor" />
	</SvgIcon>
);

export const ElectricIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M7 2v11h3v9l7-12h-4l4-8H7z" />
	</SvgIcon>
);

export const DrainIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 512 512">
		<path d="M175.158,138.105c156.268,0,282.947,126.68,282.947,282.947V448H296.421v-26.947 c0-66.972-54.291-121.263-121.263-121.263h-13.474V138.105H175.158z" fill="currentColor" />
		<path d="M296.421,165.35v255.702V448h161.684v-26.947C458.105,308.184,392.01,210.763,296.421,165.35z" fill="currentColor" />
		<polyline points="0,84.211 94.316,84.211 94.316,299.789 0,299.789" fill="currentColor" />
		<rect x="80.842" y="43.789" width="94.316" height="296.421" fill="currentColor" />
		<rect x="242.526" y="427.789" width="269.474" height="40.421" fill="currentColor" />
		<rect x="296.421" y="427.789" width="215.579" height="40.421" fill="currentColor" />
		<path d="M343.207,351.445c-18.334-44.262-52.702-78.973-96.773-97.741l15.837-37.19 c53.866,22.938,95.873,65.364,118.281,119.462L343.207,351.445z" fill="currentColor" />
		<path d="M296.421,234.67v50.718c20.153,17.989,36.165,40.416,46.786,66.057l37.345-15.468 C363.136,293.932,333.879,258.945,296.421,234.67z" fill="currentColor" />
  	</SvgIcon>
);

export const StreetLightIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 512 512">
    <path d="M263.758,139.636h201.697c12.853,0,23.273-10.42,23.273-23.273C488.727,52.201,436.527,0,372.364,0 h-15.515c-37.987,0-71.776,18.302-93.027,46.545h-77.639c-64.163,0-116.364,52.201-116.364,116.364v302.545H46.545 c-12.853,0-23.273,10.42-23.273,23.273S33.693,512,46.545,512h46.545h46.545c12.853,0,23.273-10.42,23.273-23.273 s-10.42-23.273-23.273-23.273h-23.273V162.909c0-38.498,31.32-69.818,69.818-69.818h56.646c-1.533,7.522-2.343,15.304-2.343,23.273 C240.485,129.216,250.905,139.636,263.758,139.636z" fill="currentColor" />
    <path d="M186.182,46.545c-64.163,0-116.364,52.201-116.364,116.364v302.545H46.545 c-12.853,0-23.273,10.42-23.273,23.273S33.693,512,46.545,512h46.545h46.545c12.853,0,23.273-10.42,23.273-23.273 s-10.42-23.273-23.273-23.273h-23.273V162.909c0-38.498,31.32-69.818,69.818-69.818h56.646c-1.533,7.522-2.343,15.304-2.343,23.273 c0,10.128,6.482,18.722,15.515,21.92V46.545H186.182z" fill="currentColor" />
  </SvgIcon>
);

export const RoadIcon = (props) => (
	<SvgIcon {...props} viewBox="0 -0.5 17 17">
    <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
      <path d="M14.0729979,0 L9.03234845,5.5313194e-08 L9.03234845,1.04200006 L7.958,1.042 L7.958,0 L3.083,0 L1.083,16 L16.005493,16 L14.0729979,0 Z M9,15 L8,15 L8,12 L9,12 L9,15 L9,15 Z M9,10.042 L8,10.042 L8,7 L9,7 L9,10.042 L9,10.042 Z M7.958,4.959 L7.958,2.959 L8.958,2.959 L8.958,4.959 L7.958,4.959 Z" fill="currentColor" />
    </g>
  </SvgIcon>
);

export const TrashIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M20 8h-2V6c0-1.1-.9-2-2-2H8C6.9 4 6 4.9 6 6v2H4c-1.1 0-2 .9-2 2v2h2l1 8c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2l1-8h2v-2c0-1.1-.9-2-2-2zM8 6h8v2H8V6z" />
	</SvgIcon>
);

export const BusIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z" />
	</SvgIcon>
);

export const AccessIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
	</SvgIcon>
);

export const FileUploadedIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-2 14l-3-3 1.41-1.41L12 13.17l3.59-3.59L17 11l-5 5zm-1-7V3.5L16.5 9H11z" />
	</SvgIcon>
);

export const CloseIcon = (props) => (
	<SvgIcon {...props} viewBox="0 0 24 24">
		<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
	</SvgIcon>
);