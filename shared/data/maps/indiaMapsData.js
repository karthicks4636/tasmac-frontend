import React from "react";
import {
  ZoomableGroup,
  ComposableMap,
  Geographies,
  Geography,
  Graticule,
  Annotation,
  Marker,
  Line,
} from "react-simple-maps";




//ShapeIndiaMap
export const ShapeIndiaMap = () => {
    return (
      <>
        <ComposableMap projectionConfig={{ scale: 200 }} className="worldmaps ">
          <ZoomableGroup zoom={1}>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    style={{
                      default: {
                        fill: "#e9e9e9",
                        outline: "none",
                      },
                      hover: {
                        fill: "#38cab3",
                        outline: "none",
                      },
                    }}
                  />
                ))
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>
      </>
    );
  };
  //End