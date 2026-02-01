import { AlertTriangle, PawPrint, Baby, ShieldCheck, ShieldAlert } from "lucide-react";

interface ProductSafetyWarningProps {
  isToxic?: boolean | null;
  toxicityDetails?: string | null;
  petSafe?: boolean | null;
  childSafe?: boolean | null;
}

const ProductSafetyWarning = ({
  isToxic,
  toxicityDetails,
  petSafe,
  childSafe,
}: ProductSafetyWarningProps) => {
  // Don't render if no safety data
  const hasData = isToxic !== null || petSafe !== null || childSafe !== null;
  if (!hasData) return null;

  const isFullySafe = !isToxic && petSafe && childSafe;

  return (
    <div className={`rounded-xl border p-5 ${
      isToxic 
        ? "bg-red-50 border-red-200" 
        : isFullySafe 
          ? "bg-green-50 border-green-200"
          : "bg-amber-50 border-amber-200"
    }`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        {isToxic ? (
          <ShieldAlert className="h-5 w-5 text-red-600" />
        ) : isFullySafe ? (
          <ShieldCheck className="h-5 w-5 text-green-600" />
        ) : (
          <AlertTriangle className="h-5 w-5 text-amber-600" />
        )}
        <h3 className={`font-serif text-lg font-semibold ${
          isToxic ? "text-red-800" : isFullySafe ? "text-green-800" : "text-amber-800"
        }`}>
          {isToxic ? "Peringatan Keamanan" : isFullySafe ? "Tanaman Aman" : "Informasi Keamanan"}
        </h3>
      </div>

      {/* Toxicity Warning */}
      {isToxic && (
        <div className="mb-4 p-3 bg-red-100 rounded-lg border border-red-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-800">Tanaman Beracun</p>
              {toxicityDetails && (
                <p className="text-sm text-red-700 mt-1">{toxicityDetails}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Safety Badges */}
      <div className="flex flex-wrap gap-2">
        {/* Pet Safe */}
        {petSafe !== null && (
          <div className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium ${
            petSafe 
              ? "bg-green-100 text-green-800 border border-green-200" 
              : "bg-red-100 text-red-800 border border-red-200"
          }`}>
            <PawPrint className="h-4 w-4" />
            <span>{petSafe ? "Aman untuk Hewan" : "Berbahaya untuk Hewan"}</span>
          </div>
        )}

        {/* Child Safe */}
        {childSafe !== null && (
          <div className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium ${
            childSafe 
              ? "bg-green-100 text-green-800 border border-green-200" 
              : "bg-red-100 text-red-800 border border-red-200"
          }`}>
            <Baby className="h-4 w-4" />
            <span>{childSafe ? "Aman untuk Anak" : "Jauhkan dari Anak"}</span>
          </div>
        )}
      </div>

      {/* Additional Info for Safe Plants */}
      {isFullySafe && (
        <p className="text-sm text-green-700 mt-3">
          Tanaman ini aman untuk rumah tangga dengan hewan peliharaan dan anak-anak.
        </p>
      )}
    </div>
  );
};

export default ProductSafetyWarning;
