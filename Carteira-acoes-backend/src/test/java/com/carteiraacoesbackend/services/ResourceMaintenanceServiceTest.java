package com.carteiraacoesbackend.services;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

import com.carteiraacoesbackend.domains.*;
import com.carteiraacoesbackend.dto.AtualizarCarteiraRequest;
import com.carteiraacoesbackend.dto.CarteiraRequest;
import com.carteiraacoesbackend.exceptions.ApiException;
import com.carteiraacoesbackend.integrations.Cotacao;
import com.carteiraacoesbackend.integrations.CotacaoAdapter;
import com.carteiraacoesbackend.mappers.*;
import com.carteiraacoesbackend.repositories.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

class ResourceMaintenanceServiceTest {

  @Test
  void atualizaSomenteNomeDaCarteira() {
    CarteiraRepository repo = mock(CarteiraRepository.class);
    Carteira carteira = new Carteira();
    carteira.setNome("Antiga");
    when(repo.findById(1L)).thenReturn(java.util.Optional.of(carteira));
    CarteiraMapper mapper = mock(CarteiraMapper.class);
    CarteiraService service =
        carteiraService(
            repo, mock(CarteiraAcaoRepository.class), mock(OperacaoRepository.class), mapper);

    service.atualizar(1L, new AtualizarCarteiraRequest("  Nova  "));

    org.assertj.core.api.Assertions.assertThat(carteira.getNome()).isEqualTo("Nova");
    verify(repo).save(carteira);
  }

  @Test
  void bloqueiaExclusaoDeCarteiraVinculada() {
    CarteiraRepository repo = mock(CarteiraRepository.class);
    when(repo.findById(1L)).thenReturn(java.util.Optional.of(new Carteira()));
    OperacaoRepository operacoes = mock(OperacaoRepository.class);
    when(operacoes.existsByCarteiraId(1L)).thenReturn(true);
    CarteiraService service =
        carteiraService(
            repo, mock(CarteiraAcaoRepository.class), operacoes, mock(CarteiraMapper.class));

    assertThatThrownBy(() -> service.excluir(1L))
        .isInstanceOf(ApiException.class)
        .hasMessageContaining("operações ou posições");
    verify(repo, never()).delete(any());
  }

  @Test
  void bloqueiaExclusaoDeAcaoComHistorico() {
    AcaoRepository repo = mock(AcaoRepository.class);
    when(repo.findById(1L)).thenReturn(java.util.Optional.of(new Acao()));
    when(repo.existsOperacoesById(1L)).thenReturn(false);
    HistoricoCotacaoRepository historicos = mock(HistoricoCotacaoRepository.class);
    when(historicos.existsByAcaoId(1L)).thenReturn(true);
    AcaoService service =
        new AcaoService(
            repo,
            historicos,
            mock(CarteiraAcaoRepository.class),
            mock(CotacaoAdapter.class),
            mock(CotacaoAtualizacaoService.class),
            mock(AcaoMapper.class),
            mock(CurrencyConversionService.class),
            mock(HistoricoCotacaoMapper.class));

    assertThatThrownBy(() -> service.excluir(1L))
        .isInstanceOf(ApiException.class)
        .hasMessageContaining("histórico de cotações");
    verify(repo, never()).delete(any());
  }

  @Test
  void excluiCarteiraSemVinculosElistaPosicoesVazias() {
    CarteiraRepository repo = mock(CarteiraRepository.class);
    Carteira carteira = new Carteira();
    carteira.setId(1L);
    when(repo.findById(1L)).thenReturn(Optional.of(carteira));
    CarteiraAcaoRepository posicoes = mock(CarteiraAcaoRepository.class);
    when(posicoes.existsByCarteiraId(1L)).thenReturn(false);
    OperacaoRepository operacoes = mock(OperacaoRepository.class);
    when(operacoes.existsByCarteiraId(1L)).thenReturn(false);
    CarteiraService service =
        carteiraService(repo, posicoes, operacoes, mock(CarteiraMapper.class));

    service.excluir(1L);
    verify(repo).delete(carteira);
    when(posicoes.findByCarteiraIdAndQuantidadeGreaterThan(anyLong(), any(), any()))
        .thenReturn(new PageImpl<>(List.of()));
    Assertions.assertTrue(
        service.listarPosicoesAtivas(1L, PageRequest.of(0, 10)).getContent().isEmpty());
    verify(operacoes, never()).findByCarteiraIdAndAcaoIdInOrderByDataHoraAscIdAsc(anyLong(), any());
  }

  @Test
  void listaCarteirasComOrdenacaoPadrao() {
    CarteiraRepository repo = mock(CarteiraRepository.class);
    CarteiraMapper mapper = mock(CarteiraMapper.class);
    Carteira carteira = new Carteira();
    when(repo.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(carteira)));
    CarteiraService service =
        carteiraService(repo, mock(CarteiraAcaoRepository.class), mock(OperacaoRepository.class), mapper);

    Assertions.assertEquals(1, service.listar(PageRequest.of(0, 10)).getTotalElements());
    verify(repo).findAll(any(Pageable.class));
  }

  @Test
  void cobreValidacoesDeCotacaoEExclusaoPorPosicao() {
    Assertions.assertThrows(ApiException.class, () -> AcaoService.validarCotacao(null));
    Assertions.assertThrows(
        ApiException.class,
        () -> AcaoService.validarCotacao(new Cotacao(BigDecimal.ONE, null, "Empresa")));

    AcaoRepository repo = mock(AcaoRepository.class);
    Acao acao = new Acao();
    when(repo.findById(1L)).thenReturn(Optional.of(acao));
    CarteiraAcaoRepository posicoes = mock(CarteiraAcaoRepository.class);
    when(posicoes.existsByAcaoId(1L)).thenReturn(true);
    AcaoService service =
        new AcaoService(
            repo,
            mock(HistoricoCotacaoRepository.class),
            posicoes,
            mock(CotacaoAdapter.class),
            mock(CotacaoAtualizacaoService.class),
            mock(AcaoMapper.class),
            mock(CurrencyConversionService.class),
            mock(HistoricoCotacaoMapper.class));

    assertThatThrownBy(() -> service.excluir(1L))
        .isInstanceOf(ApiException.class)
        .hasMessageContaining("operações, posições");
  }

  @Test
  void cobreExclusaoDeAcaoSemVinculosEListagemDeAcoes() {
    AcaoRepository repo = mock(AcaoRepository.class);
    Acao acao = new Acao();
    when(repo.findById(1L)).thenReturn(Optional.of(acao));
    when(repo.existsOperacoesById(1L)).thenReturn(false);
    HistoricoCotacaoRepository historicos = mock(HistoricoCotacaoRepository.class);
    when(historicos.existsByAcaoId(1L)).thenReturn(false);
    AcaoService service =
        new AcaoService(
            repo,
            historicos,
            mock(CarteiraAcaoRepository.class),
            mock(CotacaoAdapter.class),
            mock(CotacaoAtualizacaoService.class),
            mock(AcaoMapper.class),
            mock(CurrencyConversionService.class),
            mock(HistoricoCotacaoMapper.class));

    service.excluir(1L);
    verify(repo).delete(acao);
    when(repo.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(acao)));
    service.listar(PageRequest.of(0, 10));
    verify(repo).findAll(any(Pageable.class));
  }

  @Test
  void criaCarteiraEListaPorUsuarioSemRequisicaoWeb() {
    CarteiraRepository repo = mock(CarteiraRepository.class);
    CarteiraAcaoRepository posicoes = mock(CarteiraAcaoRepository.class);
    OperacaoRepository operacoes = mock(OperacaoRepository.class);
    CorretoraRepository corretoras = mock(CorretoraRepository.class);
    UsuarioService usuarios = mock(UsuarioService.class);
    CarteiraMapper mapper = mock(CarteiraMapper.class);
    Usuario usuario = new Usuario();
    usuario.setId(7L);
    Corretora corretora = new Corretora();
    corretora.setId(8L);
    when(usuarios.obterEntidade(7L)).thenReturn(usuario);
    when(corretoras.findById(8L)).thenReturn(Optional.of(corretora));
    when(repo.save(any(Carteira.class))).thenAnswer(invocation -> invocation.getArgument(0));
    when(repo.findByUsuarioId(eq(7L), any(Pageable.class))).thenReturn(new PageImpl<>(List.of()));
    CarteiraService service =
        new CarteiraService(
            repo,
            posicoes,
            corretoras,
            operacoes,
            usuarios,
            mapper,
            mock(PosicaoFinanceiraCalculator.class),
            mock(CurrencyConversionService.class));

    service.criar(new CarteiraRequest(" Carteira ", 7L, 8L));
    service.listarPorUsuario(7L, PageRequest.of(0, 10));
    verify(repo).findByUsuarioId(eq(7L), any(Pageable.class));
  }

  @Test
  void bloqueiaExclusaoDeCarteiraComPosicaoVinculada() {
    CarteiraRepository repo = mock(CarteiraRepository.class);
    when(repo.findById(1L)).thenReturn(Optional.of(new Carteira()));
    CarteiraAcaoRepository posicoes = mock(CarteiraAcaoRepository.class);
    when(posicoes.existsByCarteiraId(1L)).thenReturn(true);
    CarteiraService service =
        carteiraService(repo, posicoes, mock(OperacaoRepository.class), mock(CarteiraMapper.class));

    assertThatThrownBy(() -> service.excluir(1L))
        .isInstanceOf(ApiException.class)
        .hasMessageContaining("operações ou posições");
  }

  private CarteiraService carteiraService(
      CarteiraRepository repo,
      CarteiraAcaoRepository posicoes,
      OperacaoRepository operacoes,
      CarteiraMapper mapper) {
    return new CarteiraService(
        repo,
        posicoes,
        mock(CorretoraRepository.class),
        operacoes,
        mock(UsuarioService.class),
        mapper,
        mock(PosicaoFinanceiraCalculator.class),
        mock(CurrencyConversionService.class));
  }
}
