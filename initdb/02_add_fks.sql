

-- Adiciona FKs para a tabela Medico
ALTER TABLE Medico
ADD CONSTRAINT fk_medico_especializacao
FOREIGN KEY (especializacao_id) REFERENCES Especializacao(id);

-- Adiciona FKs para a tabela Consulta
ALTER TABLE Consulta
ADD CONSTRAINT fk_consulta_cliente
FOREIGN KEY (cliente_id) REFERENCES Cliente(id),
ADD CONSTRAINT fk_consulta_medico
FOREIGN KEY (medico_id) REFERENCES Medico(id),
ADD CONSTRAINT fk_consulta_especializacao
FOREIGN KEY (especializacao_id) REFERENCES Especializacao(id);

-- Adiciona FKs para a tabela Receita
ALTER TABLE Receita
ADD CONSTRAINT fk_receita_consulta
FOREIGN KEY (consulta_id) REFERENCES Consulta(id);

-- Adiciona FKs para a tabela Exame_imagem
ALTER TABLE Exame_imagem
ADD CONSTRAINT fk_exame_imagem_consulta
FOREIGN KEY (consulta_id) REFERENCES Consulta(id),
ADD CONSTRAINT fk_exame_imagem_especializacao
FOREIGN KEY (especializacao_id) REFERENCES Especializacao(id);

-- Adiciona FKs para a tabela Medico_Especializacao
ALTER TABLE Medico_Especializacao
ADD CONSTRAINT fk_medico_especializacao_medico
FOREIGN KEY (medico_id) REFERENCES Medico(id),
ADD CONSTRAINT fk_medico_especializacao_especializacao
FOREIGN KEY (especializacao_id) REFERENCES Especializacao(id);

-- Adicionar as FKs circulares da tabela Consulta (agora que Receita e Exame_imagem existem)
-- Nota: Estas são nullable na tabela Consulta. Para uma 1:1 estritamente obrigatória em ambos os lados,
-- seria necessário um tratamento mais avançado (DEFERRABLE) ou revisão do design.
ALTER TABLE Consulta
ADD CONSTRAINT fk_consulta_receita
FOREIGN KEY (receita_id) REFERENCES Receita(id),
ADD CONSTRAINT fk_consulta_exame_imagem
FOREIGN KEY (exame_imagem_id) REFERENCES Exame_imagem(id);