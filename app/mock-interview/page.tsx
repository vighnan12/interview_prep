import Link from "next/link";
import { ArrowRight, Briefcase, Code, ShoppingBag, User, ArrowLeft } from "lucide-react";

export default function MockInterviewPage() {
    const roles = [
        {
            id: "sales",
            title: "Sales Representative",
            icon: Briefcase,
            description: "Practice your pitch and objection handling.",
            gradient: "from-blue-500 to-cyan-500",
            bgGradient: "from-blue-50 to-cyan-50",
        },
        {
            id: "engineer",
            title: "Software Engineer",
            icon: Code,
            description: "Technical questions and system design discussions.",
            gradient: "from-purple-500 to-indigo-500",
            bgGradient: "from-purple-50 to-indigo-50",
        },
        {
            id: "retail",
            title: "Retail Associate",
            icon: ShoppingBag,
            description: "Customer service scenarios and situational questions.",
            gradient: "from-orange-500 to-pink-500",
            bgGradient: "from-orange-50 to-pink-50",
        },
        {
            id: "general",
            title: "General Interview",
            icon: User,
            description: "Common behavioral questions for any role.",
            gradient: "from-green-500 to-emerald-500",
            bgGradient: "from-green-50 to-emerald-50",
        },
    ];

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 flex flex-col items-center p-4">
            <header className="w-full max-w-5xl py-6 flex items-center">
                <Link href="/" className="p-3 hover:bg-white hover:shadow-sm rounded-full transition-all text-gray-600 border border-transparent hover:border-gray-200">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
            </header>

            <div className="max-w-5xl w-full space-y-12 py-8">
                <div className="text-center space-y-4">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        Choose Your Interview Path
                    </h1>
                    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                        Select a role to start a realistic practice session tailored to your career goals.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {roles.map((role) => (
                        <Link
                            key={role.id}
                            href={`/interview?role=${role.id}`}
                            className="group relative overflow-hidden rounded-3xl bg-white border-2 border-gray-100 p-8 hover:border-transparent hover:shadow-2xl transition-all duration-300"
                        >
                            {/* Gradient Background on Hover */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${role.bgGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                            {/* Content */}
                            <div className="relative flex items-start gap-6">
                                <div className={`p-4 rounded-2xl bg-gradient-to-br ${role.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                    <role.icon className="w-8 h-8 text-white" />
                                </div>

                                <div className="space-y-3 flex-1">
                                    <h3 className="font-bold text-2xl text-gray-900 group-hover:text-gray-800">
                                        {role.title}
                                    </h3>
                                    <p className="text-gray-600 group-hover:text-gray-700 leading-relaxed">
                                        {role.description}
                                    </p>
                                </div>

                                <div className="flex items-center">
                                    <div className={`p-2 rounded-full bg-gradient-to-br ${role.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                                        <ArrowRight className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                            </div>

                            {/* Decorative corner element */}
                            <div className={`absolute -bottom-12 -right-12 w-32 h-32 bg-gradient-to-br ${role.gradient} rounded-full opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                        </Link>
                    ))}
                </div>
            </div>
        </main>
    );
}
