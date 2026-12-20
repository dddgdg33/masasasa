import React from 'react';
import { MessageSquareIcon } from '../../../../constants';
import { Profile } from '../../../../types';
import { formatCurrency } from '../../../../utils/currency';
import { SubmittedBookingSummary } from '../../hooks/usePublicBookingForm';

interface PublicBookingSuccessProps {
    submittedData: SubmittedBookingSummary | null;
    userProfile: Profile;
}

export const PublicBookingSuccess: React.FC<PublicBookingSuccessProps> = ({ submittedData, userProfile }) => {
    if (submittedData) {
        const {
            formData: submittedFormData,
            selectedPackage,
            selectedAddOns,
            selectedAdditionalPackages = [],
            totalProject,
            userProfile: submittedProfile,
        } = submittedData;

        const selectedAddOnsText = selectedAddOns
            .map(addon => `• ${addon.name} (+${formatCurrency(addon.price)})`)
            .join('\n');
        const selectedAdditionalPackagesText = selectedAdditionalPackages
            .map(pkg => `• ${pkg.name}${pkg.durationSelection ? ` — ${pkg.durationSelection}` : ''} (+${formatCurrency(pkg.price)})`)
            .join('\n');

        const whatsappMessage = `Halo ${submittedProfile.companyName}! 👋

Saya baru saja mengirim formulir booking melalui website Anda dengan detail berikut:

📋 *INFORMASI BOOKING*
• Nama: ${submittedFormData.clientName}
• Telepon: ${submittedFormData.phone}
• Email: ${submittedFormData.email || 'Tidak diisi'}
• Lokasi: ${submittedFormData.location}
• Tanggal: ${submittedFormData.date}
• Package: ${selectedPackage?.name || 'Tidak dipilih'}
${submittedFormData.durationSelection ? `• Durasi: ${submittedFormData.durationSelection}` : ''}
${selectedAddOnsText ? `• Add-On:\n${selectedAddOnsText}` : ''}
${selectedAdditionalPackagesText ? `• Package Tambahan:\n${selectedAdditionalPackagesText}` : ''}
${submittedFormData.promoCode ? `• Kode Promo: ${submittedFormData.promoCode}` : ''}

💰 *TOTAL BIAYA*
• Total Package: ${formatCurrency(totalProject)}
• DP yang akan dibayar: ${formatCurrency(Number(submittedFormData.dp) || 0)}
${submittedFormData.transportCost ? `• Biaya Transport: ${formatCurrency(Number(submittedFormData.transportCost))}` : ''}

Mohon konfirmasi untuk langkah selanjutnya. Terima kasih! 🙏`;

        const whatsappUrl = `https://wa.me/${submittedProfile.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;

        return (
            <div className="flex items-center justify-center min-h-screen p-4">
                <div className="w-full max-w-xl p-6 md:p-8 text-center bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="mb-6">
                        <div className="w-14 h-14 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg className="w-7 h-7 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h1 className="text-xl md:text-2xl font-bold text-gray-950">Terima Kasih!</h1>
                        <p className="max-w-md mx-auto mt-3 text-sm md:text-base leading-relaxed text-gray-600">
                            Formulir pemesanan Anda telah berhasil kami terima. Tim kami akan segera menghubungi Anda untuk konfirmasi lebih lanjut.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="p-4 md:p-5 bg-white rounded-lg border border-gray-200">
                            <p className="text-sm leading-relaxed text-gray-600 mb-4">
                                Untuk konfirmasi yang lebih cepat, Anda dapat langsung menghubungi admin kami via WhatsApp:
                            </p>
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center w-full min-h-12 px-5 py-3 bg-gray-950 hover:bg-gray-800 text-white font-semibold rounded-lg transition-colors duration-200"
                            >
                                <MessageSquareIcon className="w-5 h-5 mr-2" />
                                Chat Konfirmasi Booking via WhatsApp
                            </a>
                        </div>

                        <p className="text-xs leading-relaxed text-gray-500">
                            Pesan sudah disiapkan dengan detail booking Anda. Tinggal klik kirim! 📱
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const basicWhatsappUrl = `https://wa.me/${userProfile.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent('Halo! Saya baru saja mengirim formulir booking melalui website Anda. Mohon konfirmasi untuk langkah selanjutnya. Terima kasih!')}`;

    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="w-full max-w-xl p-6 md:p-8 text-center bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="mb-6">
                    <div className="w-14 h-14 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-7 h-7 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-xl md:text-2xl font-bold text-gray-950">Terima Kasih!</h1>
                    <p className="max-w-md mx-auto mt-3 text-sm md:text-base leading-relaxed text-gray-600">
                        Formulir pemesanan Anda telah berhasil kami terima. Tim kami akan segera menghubungi Anda untuk konfirmasi lebih lanjut.
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="p-4 md:p-5 bg-white rounded-lg border border-gray-200">
                        <p className="text-sm leading-relaxed text-gray-600 mb-4">
                            Hubungi admin kami via WhatsApp untuk konfirmasi:
                        </p>
                        <a
                            href={basicWhatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center w-full min-h-12 px-5 py-3 bg-gray-950 hover:bg-gray-800 text-white font-semibold rounded-lg transition-colors duration-200"
                        >
                            <MessageSquareIcon className="w-5 h-5 mr-2" />
                            Chat via WhatsApp
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};
