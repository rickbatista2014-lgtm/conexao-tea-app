
import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";


import {
  getDoc,
  setDoc,
} from "firebase/firestore";


export interface EmpresaVerificacao {
  id: string;
  userId: string;
  tipo: "empresa" | "usuario";
  status: string;
  documentoIdentificacao?: string;
  documentoUrl?: string;
}

const COLECAO = "empresa_verificacao";

/**
 * Lista as solicitações pendentes de aprovação.
 */
export async function listarSolicitacoesPendentes(): Promise<
  EmpresaVerificacao[]
> {
  const solicitacoesRef = collection(db, COLECAO);

  const consulta = query(
    solicitacoesRef,
    where("status", "==", "pendente")
  );

  const snapshot = await getDocs(consulta);

  return snapshot.docs.map((item) => {
    const dados = item.data();

    return {
      id: item.id,
      userId: String(dados.userId ?? ""),
      tipo: dados.tipo === "empresa" ? "empresa" : "usuario",
      status: String(dados.status ?? "pendente"),
      documentoIdentificacao:
        typeof dados.documentoIdentificacao === "string"
          ? dados.documentoIdentificacao
          : undefined,
      documentoUrl:
        typeof dados.documentoUrl === "string"
          ? dados.documentoUrl
          : undefined,
    };
  });
}

/**
 * Envia uma solicitação de selo para análise.
 */

export async function buscarSeloAprovado(
  userId: string
): Promise<{ seloEmpresa: boolean; seloUsuario: boolean }> {
  if (!userId.trim()) {
    return { seloEmpresa: false, seloUsuario: false };
  }

  const solicitacoesRef = collection(db, COLECAO);
  const consulta = query(
    solicitacoesRef,
    where("userId", "==", userId)
  );

  const snapshot = await getDocs(consulta);

  const aprovadas = snapshot.docs
    .map((item) => item.data())
    .filter((dados) => dados.status === "aprovado");

  return {
    seloEmpresa: aprovadas.some((dados) => dados.tipo === "empresa"),
    seloUsuario: aprovadas.some((dados) => dados.tipo === "usuario"),
  };
}
export async function enviarSolicitacaoSelo(
  userId: string,
  tipo: "empresa" | "usuario",
  documentoIdentificacao: string,
  documentoUrl: string
): Promise<void> {
  if (!userId.trim()) {
    throw new Error("Usuário não identificado.");
  }

  if (tipo !== "empresa" && tipo !== "usuario") {
    throw new Error("Tipo de solicitação inválido.");
  }

  if (!documentoIdentificacao.trim() || !documentoUrl.trim()) {
    throw new Error("Informe a identificação e anexe o documento.");
  }

  await addDoc(collection(db, COLECAO), {
    userId,
    tipo,
    documentoIdentificacao,
    documentoUrl,
    status: "pendente",
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });
}

/**
 * Aprova uma solicitação de selo.
 */

export async function aprovarSolicitacaoSelo(
  id: string,
  userId: string,
  tipo: "empresa" | "usuario" | string
): Promise<void> {
  await atualizarSolicitacao(id, userId, tipo, "aprovado");
}

/**
 * Rejeita uma solicitação de selo.
 */
export async function rejeitarSolicitacaoSelo(
  id: string,
  userId: string,
  tipo: "empresa" | "usuario" | string
): Promise<void> {
  await atualizarSolicitacao(id, userId, tipo, "rejeitado");
}

/**
 * Atualiza a solicitação e sincroniza os selos
 * no perfil do usuário que fez a solicitação.
 */

async function atualizarSolicitacao(
  id: string,
  userId: string,
  tipo: string,
  status: "aprovado" | "rejeitado"
): Promise<void> {
  if (!id.trim() || !userId.trim()) {
    throw new Error("Solicitação sem ID ou usuário.");
  }

  if (tipo !== "empresa" && tipo !== "usuario") {
    throw new Error("Tipo de solicitação inválido.");
  }

  const solicitacaoRef = doc(db, COLECAO, id);
  const solicitacaoSnap = await getDoc(solicitacaoRef);

  if (!solicitacaoSnap.exists()) {
    throw new Error("Solicitação não encontrada.");
  }

  const dados = solicitacaoSnap.data();

  if (
    String(dados.userId || "") !== userId ||
    String(dados.tipo || "") !== tipo
  ) {
    throw new Error("Os dados da solicitação não correspondem.");
  }

  await updateDoc(solicitacaoRef, {
    status,
    atualizadoEm: serverTimestamp(),
  });
}
