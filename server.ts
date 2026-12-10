
import express from "express";
import { createServer as createViteServer } from "vite";
import { createServer } from "http";
import { Server } from "socket.io";
import { Post, AdItem, AdRequest, ChatMessage, Group } from "./types";
import { Request, Response } from "express";
import { adminAuth, adminDb, adminMessaging } from "./firebaseAdmin";
import { resolve } from "node:path";
async function startServer() {
 
const app = express();

app.use(express.json({ limit: "1mb" }));

const PORT = Number(process.env.PORT) || 3000;
const httpServer = createServer(app);


  const io = new Server(httpServer, {
    cors: {
      origin: [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost",
        "https://localhost",
        "capacitor://localhost"
      ],
    },
    maxHttpBufferSize: 1e8, // 100 MB
  });

  // Verifica o token de autenticação do Firebase
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;

    if (typeof token !== "string" || !token) {
      return next(new Error("Autenticação necessária."));
    }

    try {
      const decodedToken = await adminAuth.verifyIdToken(token);
      socket.data.uid = decodedToken.uid;

      next();
    } catch (error) {
      console.error("Falha na autenticação do Socket:", error);
      next(new Error("Token Firebase inválido."));
    }
  });

  // Global State
  let posts: Post[] = [];
  let adPlaylist: AdItem[] = [];
  let adRequests: AdRequest[] = [];
  let teaPlusAds: any[] = [];
  let groups: Group[] = [];
  let globalMessages: ChatMessage[] = [];
  let isInitialized = false;

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Cada usuário entra automaticamente na própria sala
    socket.join(socket.data.uid);

    // Broadcast updated online count to all clients
    io.emit("online_count", io.engine.clientsCount);

    socket.on("join_user_room", () => {
      const userId = socket.data.uid;

      socket.join(userId);
      console.log(`Usuário autenticado entrou na própria sala: ${userId}`);
    });

    // Send current state to the new client
    if (isInitialized) {
      socket.emit("init_state", {
        posts,
        adPlaylist,
        adRequests,
        teaPlusAds,
        groups,
        globalMessages
      });
    }

    // When client sends initial state (first client to connect)
    socket.on("set_initial_state", (state) => {
      if (!isInitialized) {
        posts = state.posts || [];
        adPlaylist = state.adPlaylist || [];
        adRequests = state.adRequests || [];
        teaPlusAds = state.teaPlusAds || [];
        groups = state.groups || [];
        globalMessages = state.globalMessages || [];

        isInitialized = true;
        console.log("Server state initialized by client");
      }

      // Always send back the current state to the client that requested it
      socket.emit("init_state", {
        posts,
        adPlaylist,
        adRequests,
        teaPlusAds,
        groups,
        globalMessages
      });
    });

    // Handle actions
    socket.on("action", async (action) => {
      switch (action.type) {
        case "UPDATE_POSTS":
          posts = action.payload;
          socket.broadcast.emit("state_update", {
            type: "posts",
            payload: posts
          });
          break;

        case "UPDATE_ADS":
          adPlaylist = action.payload;
          socket.broadcast.emit("state_update", {
            type: "ads",
            payload: adPlaylist
          });
          break;

        case "UPDATE_AD_REQUESTS":
          adRequests = action.payload;
          socket.broadcast.emit("state_update", {
            type: "adRequests",
            payload: adRequests
          });
          break;

        case "UPDATE_TEA_PLUS_ADS":
          teaPlusAds = action.payload;
          socket.broadcast.emit("state_update", {
            type: "teaPlusAds",
            payload: teaPlusAds
          });
          break;

        case "UPDATE_GROUPS":
          groups = action.payload;
          socket.broadcast.emit("state_update", {
            type: "groups",
            payload: groups
          });
          break;

        case "SEND_GLOBAL_MESSAGE": {
          const newMessage = {
            ...action.payload,
            id: `msg_${Date.now()}_${socket.id}`,
            timestamp: new Date().toISOString()
          };

          globalMessages.push(newMessage);

          // Keep only last 100 messages
          if (globalMessages.length > 100) globalMessages.shift();

          io.emit("new_global_message", newMessage);
          break;
        }

       
        
case "SEND_PRIVATE_MESSAGE": {
  const payload = action.payload;
  const recipientId = payload?.recipientId;
  const senderId = socket.data.uid;

  if (
    typeof recipientId !== "string" ||
    recipientId.length === 0 ||
    recipientId.length > 128 ||
    recipientId === senderId
  ) {
    break;
  }

  const newPrivMessage = {
    ...payload,
    senderId,
    recipientId,
    id: `pmsg_${Date.now()}_${socket.id}`,
    timestamp: new Date().toISOString()
  };

  // Envia a mensagem pelo Socket.IO
  io.to(recipientId).emit("new_private_message", newPrivMessage);
  socket.emit("new_private_message", newPrivMessage);

  // Envia notificação push somente ao destinatário
  try {
    const tokensSnapshot = await adminDb
      .collection("users")
      .doc(recipientId)
      .collection("pushTokens")
      .get();

    const tokens = tokensSnapshot.docs
      .map((tokenDoc) => tokenDoc.data().token)
      .filter((token): token is string =>
        typeof token === "string" && token.length > 0
      );

    if (tokens.length > 0) {
      const response = await adminMessaging.sendEachForMulticast({
        tokens,
        notification: {
          title: "Nova mensagem",
          body: "Você recebeu uma nova mensagem."
        },
        data: {
          type: "message",
          senderId: String(senderId),
          recipientId: String(recipientId)
        },
        android: {
          priority: "high"
        }
      });

      console.log("Resultado das notificações:", {
        enviadas: response.successCount,
        falhas: response.failureCount
      });
    } else {
      console.log("Destinatário sem token push registrado.");
    }
  } catch (error) {
    console.error("Erro ao enviar notificação push:", error);
  }

  break;
}

      }
    });

    // Signaling for calls
    socket.on("call_user", (data) => {
      socket.broadcast.emit("incoming_call", {
        from: data.from,
        signal: data.signal,
        type: data.type // 'audio' | 'video'
      });
    });

    socket.on("answer_call", (data) => {
      socket.broadcast.emit("call_accepted", data.signal);
    });

    socket.on("ice_candidate", (data) => {
      socket.broadcast.emit("ice_candidate", data.candidate);
    });

    socket.on("end_call", () => {
      socket.broadcast.emit("call_ended");
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);

      // Broadcast updated online count to all clients
      io.emit("online_count", io.engine.clientsCount);
    });
  });

  // API routes FIRST
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  // Recompensa segura do jogo Meu Bebê
  app.post("/api/baby-care/reward", async (req: Request, res: Response) => {
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!token) {
      return res.status(401).json({
        error: "Autenticação necessária."
      });
    }

    try {
      const decodedToken = await adminAuth.verifyIdToken(token);
      const uid = decodedToken.uid;

      const cuidadosPermitidos = [
        "refeicao1",
        "refeicao2",
        "refeicao3",
        "remedio",
        "banho",
        "sono",
        "brincar",
        "estudar",
        "trocarRoupa",
        "lazer"
      ];

      const cuidado = req.body?.cuidado;

      if (
        typeof cuidado !== "string" ||
        !cuidadosPermitidos.includes(cuidado)
      ) {
        return res.status(400).json({
          error: "Cuidado inválido."
        });
      }

      const babyRef = adminDb
        .collection("users")
        .doc(uid)
        .collection("babyGame")
        .doc("profile");

      const userRef = adminDb.collection("users").doc(uid);

      const resultado = await adminDb.runTransaction(async (transaction) => {
        const babySnapshot = await transaction.get(babyRef);
        const userSnapshot = await transaction.get(userRef);

        if (!babySnapshot.exists) {
          throw new Error("Perfil do bebê não encontrado.");
        }

        const data = babySnapshot.data()!;
        const createdAtMs = data.createdAt?.toMillis?.();

        if (
          typeof createdAtMs !== "number" ||
          !Number.isFinite(createdAtMs) ||
          createdAtMs <= 0 ||
          createdAtMs > Date.now()
        ) {
          throw new Error("Data de criação do bebê inválida.");
        }

        const currentBabyDay = Math.max(
          1,
          1 + Math.floor((Date.now() - createdAtMs) / 86400000)
        );

        const tarefasAtuais =
          data.careDay === currentBabyDay &&
          Array.isArray(data.careTasks)
            ? data.careTasks
            : [];

        const estrelasAtuais =
          typeof data.stars === "number" ? data.stars : 0;

        const xpAtual =
          typeof data.xp === "number" ? data.xp : 0;

        const saldoAtual =
          userSnapshot.exists &&
          typeof userSnapshot.data()?.teaBalance === "number"
            ? userSnapshot.data()!.teaBalance
            : 0;

        if (tarefasAtuais.includes(cuidado)) {
          return {
            alreadyCompleted: true,
            tarefasDoDia: tarefasAtuais,
            novasEstrelas: estrelasAtuais,
            novoTotalXp: xpAtual,
            novoNivel: typeof data.level === "number" ? data.level : 1,
            novoSaldo: saldoAtual
          };
        }

        const tarefasDoDia = [...tarefasAtuais, cuidado];
        const novasEstrelas = estrelasAtuais + 1;
        const novoTotalXp = xpAtual + 10;
        const novoNivel = Math.floor(novoTotalXp / 100) + 1;
        const novoSaldo = saldoAtual + 10;

        transaction.update(babyRef, {
          careDay: currentBabyDay,
          careTasks: tarefasDoDia,
          stars: novasEstrelas,
          xp: novoTotalXp,
          level: novoNivel
        });

        transaction.set(userRef, { teaBalance: novoSaldo }, { merge: true });

        return {
          alreadyCompleted: false,
          tarefasDoDia,
          novasEstrelas,
          novoTotalXp,
          novoNivel,
          novoSaldo
        };
      });

      return res.json({
        success: true,
        alreadyCompleted: resultado.alreadyCompleted,
        tarefasDoDia: resultado.tarefasDoDia,
        novasEstrelas: resultado.novasEstrelas,
        novoTotalXp: resultado.novoTotalXp,
        novoNivel: resultado.novoNivel,
        novoSaldo: resultado.novoSaldo
      });
    } catch (error) {
      console.error("Erro na recompensa do Meu Bebê:", error);

      if (error instanceof Error) {
        if (error.message.includes("Perfil do bebê não encontrado")) {
          return res.status(404).json({
            error: "Perfil do bebê não encontrado."
          });
        }

        if (error.message.includes("Data de criação do bebê inválida")) {
          return res.status(400).json({
            error: "Data de criação do bebê inválida."
          });
        }
      }

      return res.status(500).json({
        error: "Não foi possível registrar o cuidado."
      });
    }
  });

  // Vite middleware for development

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.use(vite.middlewares);
  } else {
    // Arquivos do aplicativo em produção
    app.use(express.static(resolve("dist")));

    // Redireciona as rotas do aplicativo para o React
    app.get(/.*/, (req: Request, res: Response) => {
      res.sendFile(resolve("dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
