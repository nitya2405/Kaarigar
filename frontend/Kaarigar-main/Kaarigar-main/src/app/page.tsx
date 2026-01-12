"use client";
import Image from "next/image";
import axios from "axios";
import { useState } from "react";
import { useRouter } from "next/navigation";
import BarLoader from "react-spinners/ClipLoader";

export default function Home() {
  interface TextileDesign {
    designName: string;
    state: string;
    region: string;
    colors: string[];
    pattern_description: string;
    materials: string[];
    likely_use: string[];
    cultural_significance: string;
    additional_notes: string;
  }

  const [image, setImage] = useState("");
  const [location, setLocation] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageDescription, setImageDescription] =
    useState<TextileDesign | null>(null);
  const generateImages = async () => {
    try {
      setHiddenStatus(false);
      setImage("");
      const response = await axios.post(`http://localhost:3000/state`, {
        state: location.trim(),
      });

      if (!response.data || !response.data.imageUrl) {
        throw new Error("Invalid response format");
      }

      setImage(response.data.imageUrl);
      setImageDescription(response.data.imageDescription);
      setImageName(response.data.imageDescription.designName);
    } catch (error) {
      console.error("Error fetching image:", error);
      alert("Failed to load image. Please try again.");
    } finally {
      setHiddenStatus(true);
    }
  };

  const [hiddenStatus, setHiddenStatus] = useState(true);
  const router = useRouter();
  return (
    <div className="h-full min-h-screen w-full bg-[#F4F2EE]  ">
      {/* {JSON .stringify(imageDescription)} */}
      <div className="flex px-4 bg-[#d8c5ab] py-8 shadow-md   ">
        <div className="   w-full flex flex-end justify-end items-center "></div>
        <div className="flex   justify-center items-center w-full pt-2   ">
          <Image src={"./mainlogo.svg"} height={150} width={150} alt="logo" />
        </div>
        <div className="w-full  flex justify-end items-center gap-4 text-2xl ">
          <button className="hover:underline">Favorites</button>
          {/* <button className="hover:underline">Signup</button> */}
          {/* <button className="hover:underline">Login</button> */}
          <button
            onClick={() => {
              router.push("/archive");
            }}
            className="hover:underline"
          >
            Archive
          </button>
        </div>
      </div>
      <div className="mt-36  flex flex-col justify-center items-center w-full">
        <div className="flex w-[800px] gap-2  ">
          <input
          onMouseEnter={()=>generateImages}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full border px-6 py-3 text-2xl outline-none  border-1 border-black rounded-lg "
            placeholder="Start by naming a region"
          />
          <button
            onClick={generateImages}
            className="text-xl  hover:scale-105 bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg"
          >
            Generate
          </button>
        </div>
        <div className={hiddenStatus ? "hidden" : "inline-block"}>
          <BarLoader/>
        </div>
        <div>
          {image && (
            <div>
              <div className="relative">
                <div className="flex w-full justify-center">
                  <Image
                    className="mt-4 "
                    src={`http://localhost:3000${image}`}
                    alt="finalImage"
                    width={400}
                    height={300}
                  />
                </div>
                <div className="flex flex-col justify-center items-center text-start max-w-xl">
                  <div className="font-bold text-3xl">
                    {imageDescription != null && imageDescription.designName}
                  </div>
                  <div className="font-semibold text-2xl">
                    {imageDescription != null && imageDescription.state}
                  </div>
                  <div>
                    {imageDescription != null &&
                      imageDescription.pattern_description}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// favorites
// login signup
// history
