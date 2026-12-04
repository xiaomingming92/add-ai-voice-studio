import { memo, type ReactNode } from "react";
import { MockFrame, type DeviceName } from "react-mockframe";

export interface PreviewDevice {
  device: DeviceName;
  label: string;
  frameWidth: number;
  frameHeight: number;
}

interface PreviewDeviceFrameProps {
  device: DeviceName;
  zoom: number;
  children: ReactNode;
}

export const PREVIEW_DEVICES: readonly PreviewDevice[] = Object.freeze([
  {
    device: "iPhone 8",
    label: "iPhone 8",
    frameWidth: 423,
    frameHeight: 877,
  },
  {
    device: "iPhone 8 Plus",
    label: "iPhone 8 Plus",
    frameWidth: 466,
    frameHeight: 960,
  },
  {
    device: "iPhone X",
    label: "iPhone X",
    frameWidth: 427,
    frameHeight: 864,
  },
  {
    device: "iPhone 17",
    label: "iPhone 17",
    frameWidth: 431.34,
    frameHeight: 902.66,
  },
  {
    device: "iPhone 18 Pro",
    label: "iPhone 18 Pro",
    frameWidth: 433.66,
    frameHeight: 905.34,
  },
  {
    device: "iPhone Duo",
    label: "iPhone Duo",
    frameWidth: 504,
    frameHeight: 716,
  },
  {
    device: "Pixel 10",
    label: "Pixel 10",
    frameWidth: 455,
    frameHeight: 967,
  },
  {
    device: "Galaxy S25",
    label: "Galaxy S25",
    frameWidth: 385,
    frameHeight: 805,
  },
]);

function PreviewDeviceFrameComponent({
  device,
  zoom,
  children,
}: PreviewDeviceFrameProps) {
  if (device === "iPhone 8") {
    return (
      <MockFrame
        className="device-mockframe"
        device={device}
        color="black"
        zoom={zoom}
        animated
      >
        {children}
      </MockFrame>
    );
  }
  if (device === "iPhone 8 Plus") {
    return (
      <MockFrame
        className="device-mockframe"
        device={device}
        color="black"
        zoom={zoom}
        animated
      >
        {children}
      </MockFrame>
    );
  }
  if (device === "iPhone X") {
    return (
      <MockFrame
        className="device-mockframe"
        device={device}
        zoom={zoom}
        animated
      >
        {children}
      </MockFrame>
    );
  }
  if (device === "iPhone 17") {
    return (
      <MockFrame
        className="device-mockframe"
        device={device}
        color="black"
        zoom={zoom}
        animated
      >
        {children}
      </MockFrame>
    );
  }
  if (device === "iPhone 18 Pro") {
    return (
      <MockFrame
        className="device-mockframe"
        device={device}
        color="black"
        zoom={zoom}
        animated
      >
        {children}
      </MockFrame>
    );
  }
  if (device === "iPhone Duo") {
    return (
      <MockFrame
        className="device-mockframe"
        device={device}
        color="night-sky"
        pose="closed"
        zoom={zoom}
        animated
      >
        {children}
      </MockFrame>
    );
  }
  if (device === "Pixel 10") {
    return (
      <MockFrame
        className="device-mockframe"
        device={device}
        color="obsidian"
        zoom={zoom}
        animated
      >
        {children}
      </MockFrame>
    );
  }
  return (
    <MockFrame
      className="device-mockframe"
      device="Galaxy S25"
      color="blue-black"
      zoom={zoom}
      animated
    >
      {children}
    </MockFrame>
  );
}

export const PreviewDeviceFrame = memo(PreviewDeviceFrameComponent);
