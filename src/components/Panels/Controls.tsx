import React from 'react';
import { Collapse, Slider, InputNumber, Select, Typography, Row, Col } from 'antd';
import { useStore } from '../../store/useStore';
import styled from 'styled-components';

const { Panel } = Collapse;
const { Text } = Typography;

const PanelContainer = styled.div`
  height: 100%;
  overflow-y: auto;
  padding: 16px;
  background: #f0f2f5;
  border-right: 1px solid #d9d9d9;
`;

const ControlRow = styled.div`
  margin-bottom: 12px;
`;

const Label = styled(Text)`
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: #666;
`;

export const Controls: React.FC = () => {
  const store = useStore();

  return (
    <PanelContainer>
      <Typography.Title level={4}>Linear Light Sim</Typography.Title>
      
      <Collapse defaultActiveKey={['1', '2', '3', '4']}>
        <Panel header="Source Geometry" key="1">
          <ControlRow>
            <Label>Length (m)</Label>
            <Row gutter={8}>
                <Col span={16}>
                    <Slider min={0.1} max={5} step={0.1} value={store.length} onChange={store.setLength} />
                </Col>
                <Col span={8}>
                    <InputNumber min={0.1} max={5} step={0.1} value={store.length} onChange={(v) => v && store.setLength(v)} style={{width: '100%'}}/>
                </Col>
            </Row>
          </ControlRow>
          <ControlRow>
             <Label>Luminous Flux (lm)</Label>
             <InputNumber min={0} max={100000} step={100} value={store.flux} onChange={(v) => v && store.setFlux(v)} style={{width: '100%'}}/>
          </ControlRow>
        </Panel>

        <Panel header="Position (Global)" key="2">
            {['X', 'Y', 'Z'].map((axis, i) => (
                <ControlRow key={axis}>
                    <Label>{axis} (m)</Label>
                    <Row gutter={8}>
                        <Col span={16}>
                            <Slider min={-10} max={10} step={0.1} value={store.position[i]} onChange={(v) => store.setPosition(i as 0|1|2, v)} />
                        </Col>
                        <Col span={8}>
                            <InputNumber min={-10} max={10} step={0.1} value={store.position[i]} onChange={(v) => v !== null && store.setPosition(i as 0|1|2, v)} style={{width: '100%'}}/>
                        </Col>
                    </Row>
                </ControlRow>
            ))}
        </Panel>

        <Panel header="Orientation (Euler)" key="3">
             {['X (Roll)', 'Y (Pitch)', 'Z (Yaw)'].map((axisLabel, i) => (
                <ControlRow key={axisLabel}>
                    <Label>Rot {axisLabel} (deg)</Label>
                    <Row gutter={8}>
                        <Col span={16}>
                             <Slider min={-180} max={180} step={1} value={Math.round(store.rotation[i] * (180/Math.PI))} onChange={(v) => store.setRotation(i as 0|1|2, v)} />
                        </Col>
                        <Col span={8}>
                            <InputNumber min={-180} max={180} step={1} value={Math.round(store.rotation[i] * (180/Math.PI))} onChange={(v) => v !== null && store.setRotation(i as 0|1|2, v)} style={{width: '100%'}}/>
                        </Col>
                    </Row>
                </ControlRow>
            ))}
        </Panel>

        <Panel header="Visualization Settings" key="4">
             <ControlRow>
                 <Label>Max Lux (Scale)</Label>
                 <InputNumber min={1} max={10000} step={10} value={store.maxLux} onChange={(v) => v && store.setMaxLux(v)} style={{width: '100%'}}/>
             </ControlRow>
             <ControlRow>
                 <Label>Colormap</Label>
                 <Select value={store.colormap} style={{ width: '100%' }} onChange={store.setColormap}>
                     <Select.Option value="turbo">Turbo</Select.Option>
                     <Select.Option value="viridis">Viridis</Select.Option>
                     <Select.Option value="magma">Magma</Select.Option>
                 </Select>
             </ControlRow>
        </Panel>
      </Collapse>
    </PanelContainer>
  );
};
