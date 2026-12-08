
// export default function GameResult({gameresult,Onback})
// {
//   let  path = gameresult = "win" ? "/imgs/won.png" : "/imgs/lose.png"
//   return (
//     <div className="fixed inset-0 z-[100] grid place-items-center bg-ink/70 p-4 backdrop-blur-sm">
//       <section
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="game-result-title"
//         data-result={result}
//         className="relative aspect-square w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-card shadow-2xl"
//       >

//         <img
//           src={path}
//           alt={titleText}
//           className="h-full w-full object-cover object-center select-none"
//         />

//         <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/75 via-black/30 to-transparent pt-10 pb-6">
//           <button
//             type="button"
//             onClick={onExit}
//             className="group relative inline-flex min-w-[220px] cursor-pointer select-none items-center justify-center rounded-lg border-2 border-amber-400/80 bg-gradient-to-b from-[#7a222a] via-[#52151b] to-[#2e0b0e] px-10 py-3 shadow-[0_0_24px_rgba(245,158,11,0.32),0_6px_14px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-amber-200/35 transition-all duration-150 ease-out hover:brightness-110 hover:border-amber-300 hover:shadow-[0_0_32px_rgba(251,191,36,0.5)] active:translate-y-0.5 active:scale-[0.99]"
//           >
//             <span className="bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-lg font-extrabold uppercase tracking-[0.18em] text-transparent drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]">
//               EXIT
//             </span>
//           </button>
//         </div>
//       </section>
//     </div>
//   );
// };