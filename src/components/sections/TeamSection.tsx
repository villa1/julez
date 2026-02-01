import budiPhoto from "@/assets/team/budi-santoso.jpg";
import sitiPhoto from "@/assets/team/siti-aminah.jpg";
import agusPhoto from "@/assets/team/agus-wijaya.jpg";

const team = [
  {
    name: "Budi Santoso",
    role: "CEO & Founder",
    description: "20+ tahun pengalaman di industri nursery dan lanskap.",
    photo: budiPhoto,
  },
  {
    name: "Siti Aminah",
    role: "Head of Operations",
    description: "Ahli dalam manajemen supply chain tanaman hias.",
    photo: sitiPhoto,
  },
  {
    name: "Agus Wijaya",
    role: "Lead Horticulturist",
    description: "Spesialis budidaya dan perawatan tanaman tropis.",
    photo: agusPhoto,
  },
];

const TeamSection = () => {
  return (
    <section id="about" className="py-10 md:py-16 bg-accent/20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <header className="text-center max-w-xl mx-auto mb-12">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-3">
            The Nurserymen
          </h2>
          <p className="text-muted-foreground text-sm md:text-base">
            Tim profesional dengan dedikasi tinggi untuk menyediakan tanaman berkualitas terbaik.
          </p>
        </header>

        {/* Team Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 max-w-3xl mx-auto">
          {team.map((member) => (
            <article
              key={member.name}
              className="bg-background rounded-xl p-5 text-center shadow-sm border border-border/50 hover:shadow-md transition-shadow"
            >
              {/* Profile Photo */}
              <figure className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-2 border-primary/20">
                <img
                  src={member.photo}
                  alt={`Foto profil ${member.name}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </figure>

              {/* Info */}
              <h3 className="font-serif font-semibold text-foreground mb-0.5">
                {member.name}
              </h3>
              <p className="text-xs font-medium text-primary mb-2">
                {member.role}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {member.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
