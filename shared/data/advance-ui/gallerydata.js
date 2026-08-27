import React, { Fragment, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Video from "yet-another-react-lightbox/plugins/video";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/plugins/thumbnails.css";

export const LightboxGallery1 = () => {

    const [open, setOpen] = useState(false);
    const value = true;
    const div = value.toString(); // Convert the value to a string
    return (
        <Fragment>
            <div className="col-span-12 lg:col-span-3">
                <div className="inner">
                    <a href="#!" className='gallery'>
                        <img src={"../../../assets/img/gallery/2.jpg"} alt='media2' className=" w-full" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">
                <div className="inner">
                    <a href="#!" className='gallery'>
                        <img src={"../../../assets/img/gallery/4.jpg"} alt='media3' className="" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">

                <div className="inner">
                    <a href="#!" className='gallery'>
                        <img src={"../../../assets/img/gallery/3.jpg"} alt='media4' className=" w-full" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">

                <div className="inner">
                    <a href="#!" className='gallery'>
                        <img src={"../../../assets/img/gallery/1.jpg"} alt='media5' className="" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>

            <Lightbox open={open} close={() => setOpen(false)} plugins={[Captions]} zoom={{
                maxZoomPixelRatio: 10,
                scrollToZoom: true

            }}
                slides={[{
                    src: "../../../assets/img/gallery/1.jpg", title: "Image-1",
                }, {
                    src: "../../../assets/img/gallery/4.jpg", title: "Image-2",
                }, {
                    src: "../../../assets/img/gallery/3.jpg", title: "Image-3",
                }, {
                    src: "../../../assets/img/gallery/5.jpg", title: "Image-4",
                },]}

            />

        </Fragment>
    );
};

export const LightboxGalleryDescription = () => {

    const [open, setOpen] = useState(false);
    const value = true;
    const div = value.toString(); // Convert the value to a string
    return (
        <Fragment>
            <div className="col-span-12 lg:col-span-3">
                <div className="inner">
                    <a href="#!" data-glightbox='title:Description Bottom' className="gallery2" >
                        <img src={"../../../assets/img/gallery/2.jpg"} alt='media2' className='w-full' onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3 ">
                <div className="inner">
                    <a href="#!" className="gallery2" >
                        <img src={"../../../assets/img/gallery/4.jpg"} alt='media3' onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">

                <div className="inner">
                    <a href="#!" className="gallery2" >
                        <img src={"../../../assets/img/gallery/8.jpg"} alt='media4' className="gallery2" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">

                <div className="inner">
                    <a href="#!" className="gallery2" >
                        <img src={"../../../assets/img/gallery/7.jpg"} alt='media5' className="gallery2" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>

            <Lightbox open={open} close={() => setOpen(false)} plugins={[Captions]} captions={{ descriptionTextAlign: "center", titleTextalign: "end" }} zoom={{
                scrollToZoom: true

            }}
                slides={[{

                    src: "../../../assets/img/gallery/1.jpg", title: "Image-1",
                    description: "Veliki zali, Dubravica, Croatia",
                }, {

                    src: "../../../assets/img/gallery/8.jpg", title: "Image-2",
                    description: "Veliki zali, Dubravica, Croatia",
                }, {
                    src: "../../../assets/img/gallery/3.jpg", title: "Image-3",
                    description: "Veliki zali, Dubravica, Croatia",
                }, {
                    src: "../../../assets/img/gallery/7.jpg", title: "Image-4",
                    description: "Veliki zali, Dubravica, Croatia",
                },]}

            />

        </Fragment>
    );
};

export const LightboxGalleryVideo = () => {

    const [open, setOpen] = useState(false);
    const value = true;
    const div = value.toString(); // Convert the value to a string
    return (
        <Fragment>
            <div className="col-span-12 lg:col-span-3">
                <div className="inner">
                    <a href="#!" className="gallery3" >
                        <img src={"../../../assets/img/gallery/10.jpg"} alt='media4' className="gallery3" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">
                <div className="inner">
                    <a href="#!" className="gallery3" >
                        <img src={"../../../assets/img/gallery/9.jpg"} alt='media5' className="gallery3" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">
                <div className="inner">
                    <a href="#!" className="gallery3" >
                        <img src={"../../../assets/img/gallery/8.jpg"} alt='media5' className="gallery3" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>
            <div className="col-span-12 lg:col-span-3">
                <div className="inner">
                    <a href="#!" className="gallery3" >
                        <img src={"../../../assets/img/gallery/7.jpg"} alt='media5' className="gallery3" onClick={() => setOpen(true)} />
                    </a>
                </div>
            </div>

            <Lightbox open={open} close={() => setOpen(false)} plugins={[Video]} captions={{ descriptionTextAlign: "center", titleTextalign: "end" }}

                slides={[
                    {

                        src: "../../../assets/img/gallery/10.jpg",
                        type: "video",
                        width: 1280,
                        height: 720,
                        sources: [
                            {
                                src: "../../../assets/img/video/gallery-video-1.mp4",
                                type: "video/mp4"
                            }
                        ]

                    }, {

                        src: "../../../assets/img/gallery/9.jpg", type: "video",
                        width: 1280,
                        height: 720,
                        sources: [
                            {
                                src: "../../../assets/img/video/gallery-video-1.mp4",
                                type: "video/mp4"
                            }
                        ]

                    }, {
                        src: "../../../assets/img/gallery/8.jpg", type: "video",
                        width: 1280,
                        height: 720,
                        sources: [
                            {
                                src: "../../../assets/img/video/gallery-video-1.mp4",
                                type: "video/mp4"
                            }
                        ]

                    }, {
                        src: "../../../assets/img/gallery/7.jpg", type: "video",
                        width: 1280,
                        height: 720,
                        sources: [
                            {
                                src: "../../../assets/img/video/gallery-video-1.mp4",
                                type: "video/mp4"
                            }
                        ]

                    },

                ]}

            />

        </Fragment>
    );
};
