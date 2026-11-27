import { accountService } from "../services/account.js";
import { asyncHandler } from "../utils/errors.js";
import { createBrandedPdf } from "../utils/pdf.js";

export const profile = asyncHandler(async (req, res) => {
  res.json(await accountService.profile(req.user.sub));
});

export const updateProfile = asyncHandler(async (req, res) => {
  res.json(await accountService.updateProfile(req.user.sub, req.body));
});

export const card = asyncHandler(async (req, res) => {
  res.json(await accountService.card(req.user.sub));
});

export const cardPdf = asyncHandler(async (req, res) => {
  const cardData = await accountService.card(req.user.sub);
  const pdf = createBrandedPdf({
    title: "Aurea ID",
    subtitle: "Carteirinha digital do associado",
    status: cardData.membership.status === "active" ? "ATIVA" : cardData.membership.status,
    fields: [
      { label: "Titular", value: cardData.user.name },
      { label: "Plano", value: cardData.user.plan?.name || "Nao informado" },
      { label: "Aurea ID", value: cardData.membership.id },
      { label: "Validade", value: "Enquanto a assinatura estiver ativa" },
    ],
    accessCode: cardData.qrCode,
  });
  res.type("application/pdf");
  if (req.query.download === "1") res.attachment("carteirinha-aurea-park.pdf");
  res.send(pdf);
});

export const changePlan = asyncHandler(async (req, res) => {
  res.json(await accountService.changePlan(req.user.sub, req.body.planId));
});
