"use client";
import axios from "axios";
import Image from "next/image";
import { useEffect, useState } from "react";

const Archive = () => {
  const [images, setImages] = useState<string[]>([]);
  useEffect(() => {
    const getImages = async () => {
      const images = await axios.get("http://localhost:3000/images");
      setImages(images.data.images);
    };
    getImages();
  }, []);

  const [star, setStar] = useState<string|null>("star2")
  return (
    <>
      <div className="w-full flex justify-center font-extrabold text-4xl mb-2">
        Archive
      </div>
      <div className="grid grid-cols-6 relative">
        {images.length > 0 && images.map((image, key) => {
          return (
            <div className="col-span-1 relative " key={key}>
              <Image
              loading="lazy"
              className="p-2 hover"
                src={`http://localhost:3000/${image}`}
                alt="finalImage"
                width={300}
                height={200}
              />
              <Image src={`/stars/${star}.svg`} onClick={()=>{
                setStar("star1")
              }} className="absolute left-2 z-10 top-2" width={"40"} height={"40"} alt="start"/>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Archive;
