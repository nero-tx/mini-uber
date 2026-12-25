import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

// Pickup -> dead end. Shared by the road, the dashed route and the car.
const ROUTE = "M 80 420 V 300 H 240 V 180 H 420 V 100 H 500";
const HORIZONTAL_STREETS = [100, 180, 300, 420];
const VERTICAL_STREETS = [80, 240, 420, 540];

// SVG animations ignore CSS motion settings, so we check in JS.
function usePrefersReducedMotion(): boolean {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(
    () => window.matchMedia(query).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function Car() {
  return (
    <g>
      <rect
        x="-19"
        y="-11"
        width="38"
        height="22"
        rx="7"
        className="fill-white"
      />
      <rect
        x="-8"
        y="-8"
        width="19"
        height="16"
        rx="4"
        className="fill-neutral-900"
      />
      <rect
        x="16"
        y="-8"
        width="3"
        height="5"
        rx="1"
        className="fill-amber-300"
      />
      <rect
        x="16"
        y="3"
        width="3"
        height="5"
        rx="1"
        className="fill-amber-300"
      />
    </g>
  );
}

function CityMap() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <svg
      viewBox="0 0 600 500"
      aria-hidden="true"
      className="max-h-[34vh] w-full md:col-start-2 md:row-start-1 md:max-h-[80vh]"
    >
      <g className="fill-none stroke-neutral-900 stroke-14">
        {HORIZONTAL_STREETS.map((y) => (
          <path key={`h${y}`} d={`M0 ${y}H600`} />
        ))}
        {VERTICAL_STREETS.map((x) => (
          <path key={`v${x}`} d={`M${x} 0V500`} />
        ))}
      </g>

      <path
        d={ROUTE}
        className="fill-none stroke-neutral-800 stroke-26 [stroke-linejoin:round]"
      />
      <path
        d={ROUTE}
        className="fill-none stroke-amber-300 stroke-4 [stroke-dasharray:10_10]"
      >
        {!reducedMotion && (
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="-20"
            dur="1s"
            repeatCount="indefinite"
          />
        )}
      </path>

      {/* pickup */}
      <circle cx="80" cy="420" r="11" className="fill-white" />
      <circle cx="80" cy="420" r="4" className="fill-neutral-950" />

      {/* missing destination */}
      <circle
        cx="500"
        cy="100"
        r="18"
        className="origin-center fill-amber-300/40 transform-fill motion-safe:animate-ping"
      />
      <g transform="translate(500 100)">
        <path
          d="M0 0C-6-12-20-22-20-36a20 20 0 1 1 40 0C20-22 6-12 0 0Z"
          className="fill-amber-300"
        />
        <text
          y="-29"
          textAnchor="middle"
          className="fill-neutral-950 text-[22px] font-extrabold"
        >
          ?
        </text>
      </g>

      {reducedMotion ? (
        <g transform="translate(465 100)">
          <Car />
        </g>
      ) : (
        <g>
          <Car />
          <animateMotion
            dur="6s"
            repeatCount="indefinite"
            rotate="auto"
            calcMode="linear"
            keyPoints="0;0.93;0.93"
            keyTimes="0;0.75;1"
            path={ROUTE}
          />
        </g>
      )}
    </svg>
  );
}

export default function NotFound() {
  const { pathname, key } = useLocation();
  const navigate = useNavigate();

  // key === "default" means this is the first page in the session,
  // so "back" would leave the app.
  const goBack = () => {
    if (key === "default") navigate("/");
    else navigate(-1);
  };

  return (
    <div className="bg-neutral-950">
      <div className="mx-auto container  grid min-h-dvh content-center justify-center gap-3 p-4 font-sans text-white grid-cols-[minmax(0,30rem)] md:grid-cols-[minmax(320px,420px)_1fr] md:items-center md:gap-8 md:p-14">
        <CityMap />

        <section
          aria-labelledby="not-found-title"
          className="rounded-3xl bg-white p-6 text-neutral-950 shadow-2xl md:col-start-1 md:row-start-1 md:p-8"
        >
          <p className="mb-4 inline-block rounded-full bg-amber-300 px-2.5 py-1 text-[13px] font-bold">
            Error 404
          </p>
          <h1
            id="not-found-title"
            className="mb-2 text-3xl font-bold tracking-tight md:text-4xl"
          >
            No route found
          </h1>
          <p className="mb-6 leading-normal text-neutral-600">
            Your driver looked everywhere, but this destination isn't on our
            map.
          </p>

          <dl>
            <div className="relative pb-4 pl-7 before:absolute before:left-0.75 before:top-1 before:size-2.5 before:rounded-full before:bg-neutral-950 after:absolute after:bottom-0 after:left-1.75 after:top-4.5 after:w-0.5 after:bg-neutral-300">
              <dt className="text-xs text-neutral-500">Pickup</dt>
              <dd className="font-semibold">Your current location</dd>
            </div>
            <div className="relative pb-4 pl-7 before:absolute before:left-0.75 before:top-1 before:size-2.5 before:rounded-xs before:bg-amber-300">
              <dt className="text-xs text-neutral-500">Drop-off</dt>
              <dd className="truncate font-mono font-semibold" title={pathname}>
                {pathname}
              </dd>
            </div>
          </dl>

          <div className="mb-2 flex justify-between gap-3 border-t border-neutral-200 py-4 text-sm">
            <span>Trip fare</span>
            <strong>Free. We got lost.</strong>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={goBack}
              className="flex-center group rounded-lg border border-yellow-400/60 bg-yellow-400 px-5 py-2.5 text-sm font-semibold text-neutral-950 shadow-sm shadow-yellow-500/20 transition-all duration-200 hover:border-yellow-500 hover:bg-yellow-500 hover:shadow-md hover:shadow-yellow-500/25 active:scale-[0.97]"
            >
              <ArrowLeft
                size={18}
                className="transition-transform duration-200 group-hover:-translate-x-1"
              />
              Go back
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
